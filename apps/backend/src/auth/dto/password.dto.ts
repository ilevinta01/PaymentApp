import { IsEmail, IsString, Matches, MaxLength, MinLength } from "class-validator";
import { tr } from "../../i18n/lang";

// Требования к новому паролю: минимум 8 символов, хотя бы одна буква и одна цифра.
const PASSWORD_MESSAGE = () =>
  tr({
    ru: "Пароль: минимум 8 символов, хотя бы одна буква и одна цифра",
    ro: "Parola: minimum 8 caractere, cel puțin o literă și o cifră",
  });
const TOO_LONG = () =>
  tr({ ru: "Пароль слишком длинный (максимум 72 символа)", ro: "Parola este prea lungă (maximum 72 de caractere)" });

export class ForgotPasswordDto {
  @IsEmail()
  email!: string;
}

export class SetPasswordDto {
  @IsString()
  token!: string;

  @IsString()
  @MinLength(8, { message: PASSWORD_MESSAGE })
  @MaxLength(72, { message: TOO_LONG })
  @Matches(/\p{L}/u, { message: PASSWORD_MESSAGE })
  @Matches(/\d/, { message: PASSWORD_MESSAGE })
  password!: string;
}

export class ChangePasswordDto {
  @IsString()
  currentPassword!: string;

  @IsString()
  @MinLength(8, { message: PASSWORD_MESSAGE })
  @MaxLength(72, { message: TOO_LONG })
  @Matches(/\p{L}/u, { message: PASSWORD_MESSAGE })
  @Matches(/\d/, { message: PASSWORD_MESSAGE })
  newPassword!: string;
}
