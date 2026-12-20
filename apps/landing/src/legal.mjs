// Кто отвечает за данные из формы заявки. Подставляется в страницу конфиденциальности.
// Задаётся переменными LANDING_OPERATOR и LANDING_EMAIL (в netlify.toml или в настройках сайта).
// Пока оба значения не заданы, страница и ссылки на неё не создаются — на сайте не должно быть заглушек.
export const legal = {
  operator: process.env.LANDING_OPERATOR || "",
  email: process.env.LANDING_EMAIL || "",
};
export const legalReady = Boolean(legal.operator && legal.email);
