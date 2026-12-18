import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { JwtPayload, PaymentMethod, Role } from "@oplata/shared";
import { getCurrentPeriodMonth } from "../common/period";
import { PrismaService } from "../prisma/prisma.service";
import { TelegramBotService } from "../telegram/telegram-bot.service";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { UpdatePaymentDto } from "./dto/update-payment.dto";
import { tr, runWithLang, langOf } from "../i18n/lang";

const WITH_STUDENT = {
  student: { select: { id: true, fullName: true } },
} as const;

const methodLabel = (method: PaymentMethod): string =>
  method === PaymentMethod.CASH ? tr({ ru: "Наличные", ro: "Numerar" }) : tr({ ru: "Карта", ro: "Card" });

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegramBot: TelegramBotService,
  ) {}

  findAll(tenantId: string, periodMonth?: string) {
    return this.prisma.payment.findMany({
      where: { tenantId, periodMonth: periodMonth ?? getCurrentPeriodMonth() },
      include: WITH_STUDENT,
      orderBy: { dateTime: "desc" },
    });
  }

  async create(tenantId: string, user: JwtPayload, dto: CreatePaymentDto) {
    const student = await this.prisma.student.findFirst({
      where: { id: dto.studentId, tenantId },
      include: { group: { include: { teachers: { select: { id: true } } } } },
    });
    if (!student) throw new NotFoundException(tr({ ru: "Ученик не найден", ro: "Elevul nu a fost găsit" }));

    if (user.role === Role.TEACHER && !student.group.teachers.some((t) => t.id === user.sub)) {
      throw new ForbiddenException(tr({ ru: "У вас нет доступа к группе этого ученика", ro: "Nu aveți acces la grupa acestui elev" }));
    }

    const settings = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });

    let amount: number;
    if (user.role === Role.TEACHER) {
      amount = Number(student.group.monthlyPrice);
    } else {
      if (dto.amount === undefined) {
        throw new BadRequestException(tr({ ru: "Для Супер-Админа поле суммы обязательно", ro: "Pentru Super-Administrator câmpul „Suma” este obligatoriu" }));
      }
      amount = dto.amount;
    }

    if (dto.fromBalance) {
      if (Number(student.balance) < amount) {
        throw new BadRequestException(tr({ ru: "На балансе ученика недостаточно средств", ro: "Soldul elevului este insuficient" }));
      }
    } else {
      if (!dto.paymentMethod) throw new BadRequestException(tr({ ru: "Не указан способ оплаты", ro: "Metoda de plată nu este specificată" }));
      if (dto.paymentMethod === PaymentMethod.CARD && !settings?.isCardEnabled) {
        throw new ForbiddenException(tr({ ru: "Оплата картой не включена в настройках детского центра", ro: "Plata cu cardul nu este activată în setările centrului" }));
      }
    }

    const periodMonth = user.role === Role.SUPER_ADMIN && dto.periodMonth ? dto.periodMonth : getCurrentPeriodMonth();

    const [payment] = await this.prisma.$transaction([
      this.prisma.payment.create({
        data: {
          tenantId,
          studentId: student.id,
          amount,
          paymentMethod: dto.fromBalance ? PaymentMethod.CASH : dto.paymentMethod!,
          createdById: user.sub,
          periodMonth,
          fundedFromBalance: !!dto.fromBalance,
        },
        include: WITH_STUDENT,
      }),
      ...(dto.fromBalance
        ? [
            this.prisma.student.update({
              where: { id: student.id },
              data: { balance: { decrement: amount } },
            }),
            this.prisma.balanceTransaction.create({
              data: {
                tenantId,
                studentId: student.id,
                amount: -amount,
                kind: "GROUP_CONSUMPTION",
                createdById: user.sub,
                note: tr({ ru: `Месяц ${periodMonth}`, ro: `Luna ${periodMonth}` }),
              },
            }),
          ]
        : []),
    ]);


    if (settings?.isTelegramEnabled && settings?.telegramBotToken && student.parentTelegramChatId) {
      // Квитанция родителю уходит на языке центра, а не того, кто нажал кнопку.
      const text = runWithLang(langOf(settings), () => {
        const method = dto.fromBalance
          ? tr({ ru: "С баланса (аванс)", ro: "Din sold (avans)" })
          : methodLabel(dto.paymentMethod!);
        return [
          tr({ ru: "Оплата получена", ro: "Plată primită" }),
          tr({ ru: `Ученик: ${student.fullName}`, ro: `Elev: ${student.fullName}` }),
          tr({ ru: `Сумма: ${amount}`, ro: `Suma: ${amount}` }),
          tr({ ru: `Способ: ${method}`, ro: `Metodă: ${method}` }),
          tr({ ru: `Месяц: ${periodMonth}`, ro: `Luna: ${periodMonth}` }),
        ].join("\n");
      });
      await this.telegramBot.sendToParent(tenantId, settings.telegramBotToken, student.parentTelegramChatId, text);
    }

    return payment;
  }

  async update(tenantId: string, editedById: string, paymentId: string, dto: UpdatePaymentDto) {
    const payment = await this.prisma.payment.findFirst({ where: { id: paymentId, tenantId } });
    if (!payment) throw new NotFoundException(tr({ ru: "Платёж не найден", ro: "Plata nu a fost găsită" }));

    const newAmount = dto.amount ?? Number(payment.amount);
    const newMethod = dto.paymentMethod ?? payment.paymentMethod;

    if (newAmount === Number(payment.amount) && newMethod === payment.paymentMethod) {
      throw new BadRequestException(tr({ ru: "Нет изменений для сохранения", ro: "Nu există modificări de salvat" }));
    }

    if (newMethod === PaymentMethod.CARD) {
      const settings = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });
      if (!settings?.isCardEnabled) {
        throw new ForbiddenException(tr({ ru: "Оплата картой не включена в настройках детского центра", ro: "Plata cu cardul nu este activată în setările centrului" }));
      }
    }

    const [updated] = await this.prisma.$transaction([
      this.prisma.payment.update({
        where: { id: paymentId },
        data: { amount: newAmount, paymentMethod: newMethod },
        include: WITH_STUDENT,
      }),
      this.prisma.paymentLog.create({
        data: {
          tenantId,
          paymentId,
          oldAmount: payment.amount,
          newAmount,
          oldMethod: payment.paymentMethod,
          newMethod,
          reason: dto.reason,
          editedById,
        },
      }),
    ]);

    return updated;
  }
}
