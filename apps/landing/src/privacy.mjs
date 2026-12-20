// Тексты страницы конфиденциальности (RU и RO). {operator} и {email} подставляются из legal.mjs.
// ВАЖНО: текст перед публикацией стоит показать юристу.
export const privacy = {
  ru: {
    path: "/privacy/",
    link: "Политика конфиденциальности",
    title: "Политика конфиденциальности — paymall",
    description: "Какие данные собирает форма заявки на сайте paymall, зачем они нужны, как долго хранятся и как отозвать согласие.",
    h1: "Политика конфиденциальности",
    updated: "Обновлено: 20 декабря 2026",
    back: "← На главную",
    sections: [
      ["Кто мы", [
        "Сайт paymall.md принадлежит {operator} (далее — «мы»). Это сайт программы для учёта оплат детских центров и студий.",
        "Связаться с нами по любым вопросам о данных: {email}.",
      ]],
      ["Какие данные мы собираем", [
        "Только то, что вы сами вводите в форме «Запросите демо»: имя, название центра, телефон или Telegram, комментарий (по желанию).",
        "Мы не используем рекламные и аналитические cookie и не отслеживаем вас на сайте. Технический хостинг-провайдер (Netlify) может вести служебные журналы обращений к сайту — IP-адрес и время визита — для безопасности и работы сервиса.",
      ]],
      ["Зачем мы это делаем", [
        "Чтобы связаться с вами, ответить на заявку и провести демонстрацию программы. Мы не рассылаем рекламу и не передаём ваши данные для маркетинга третьим лицам.",
        "Основание — ваше согласие, которое вы даёте, отметив галочку перед отправкой формы.",
      ]],
      ["Кому доступны данные", [
        "Нам и сервису Netlify, на котором работает сайт и который принимает заявки (серверы в ЕС и США). Другим лицам данные не передаются, кроме случаев, когда этого требует закон.",
      ]],
      ["Сколько мы храним данные", [
        "Пока идёт общение по заявке, и не дольше 12 месяцев после последнего контакта, если вы не стали клиентом. Затем заявка удаляется.",
      ]],
      ["Ваши права", [
        "Вы можете узнать, какие данные о вас у нас есть, исправить их, потребовать удаления, ограничить обработку и в любой момент отозвать согласие. Для этого напишите на {email}.",
        "Вы также вправе подать жалобу в Национальный центр по защите персональных данных Республики Молдова (CNPDCP).",
      ]],
      ["Данные учеников и родителей в приложении", [
        "Данные учеников и родителей вносит в приложение сам детский центр, который использует программу, и он отвечает за их обработку. Родителям бот центра показывает отдельную политику и просит согласие — без согласия уведомления не отправляются, отозвать его можно командой /revoke.",
      ]],
      ["Изменения", [
        "Если мы изменим эту политику, новая версия появится на этой странице с новой датой.",
      ]],
    ],
  },
  ro: {
    path: "/ro/confidentialitate/",
    link: "Politica de confidențialitate",
    title: "Politica de confidențialitate — paymall",
    description: "Ce date colectează formularul de pe site-ul paymall, în ce scop, cât timp se păstrează și cum puteți retrage acordul.",
    h1: "Politica de confidențialitate",
    updated: "Actualizat: 20 decembrie 2026",
    back: "← Pagina principală",
    sections: [
      ["Cine suntem", [
        "Site-ul paymall.md aparține {operator} (în continuare — „noi”). Este site-ul unei aplicații pentru evidența plăților în centre de copii și studiouri.",
        "Ne puteți contacta pentru orice întrebare despre date la: {email}.",
      ]],
      ["Ce date colectăm", [
        "Doar ceea ce introduceți dumneavoastră în formularul „Cereți o demonstrație”: numele, denumirea centrului, telefonul sau contul de Telegram, un comentariu (opțional).",
        "Nu folosim cookie-uri publicitare sau de analiză și nu vă urmărim pe site. Furnizorul tehnic de găzduire (Netlify) poate păstra jurnale de serviciu ale accesărilor — adresa IP și ora vizitei — pentru securitate și funcționarea serviciului.",
      ]],
      ["În ce scop", [
        "Pentru a vă contacta, a răspunde la cerere și a efectua demonstrația aplicației. Nu trimitem reclame și nu transmitem datele dumneavoastră unor terți în scop de marketing.",
        "Temeiul este acordul dumneavoastră, pe care îl exprimați bifând căsuța înainte de trimiterea formularului.",
      ]],
      ["Cine are acces la date", [
        "Noi și serviciul Netlify, pe care funcționează site-ul și care primește cererile (servere în UE și SUA). Datele nu sunt transmise altor persoane, cu excepția cazurilor în care legea o cere.",
      ]],
      ["Cât timp păstrăm datele", [
        "Cât timp durează comunicarea pe marginea cererii și cel mult 12 luni după ultimul contact, dacă nu deveniți client. După aceea cererea se șterge.",
      ]],
      ["Drepturile dumneavoastră", [
        "Puteți afla ce date despre dumneavoastră deținem, le puteți rectifica, puteți cere ștergerea lor, restricționarea prelucrării și puteți retrage oricând acordul. Pentru aceasta scrieți-ne la {email}.",
        "Aveți dreptul să depuneți o plângere la Centrul Național pentru Protecția Datelor cu Caracter Personal al Republicii Moldova (CNPDCP).",
      ]],
      ["Datele elevilor și ale părinților din aplicație", [
        "Datele elevilor și ale părinților sunt introduse în aplicație de centrul de copii care folosește programul, iar centrul răspunde de prelucrarea lor. Părinților, botul centrului le afișează o politică separată și le cere acordul — fără acord nu se trimit notificări, iar acordul poate fi retras prin comanda /revoke.",
      ]],
      ["Modificări", [
        "Dacă modificăm această politică, noua versiune va apărea pe această pagină cu o dată nouă.",
      ]],
    ],
  },
};
