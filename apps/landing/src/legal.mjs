// Кто отвечает за данные из формы заявки. Подставляется в страницу конфиденциальности.
// Значения берутся из переменных окружения (см. netlify.toml). Пока имя и e-mail не заданы,
// страница и ссылки на неё не создаются — на сайте не должно быть заглушек.
export const legal = {
  operator: {
    ru: process.env.LANDING_OPERATOR_RU || process.env.LANDING_OPERATOR || "",
    ro: process.env.LANDING_OPERATOR_RO || process.env.LANDING_OPERATOR || "",
  },
  email: process.env.LANDING_EMAIL || "",
};
export const legalReady = Boolean(legal.operator.ru && legal.operator.ro && legal.email);
