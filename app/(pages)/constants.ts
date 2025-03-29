export const dashboardFaq = [
  {
    question: "Jaké jsou základní funkce webové aplikace?",
    answer: "Aplikace umožňuje plánování tras optických vláken, zobrazení dat naměřených v rámci experimentů a správu uživatelského profilu.",
  },
  {
    question: "Co obsahuje stránka Plánovač?",
    answer: "Stránka Plánovač obsahuje nástroje pro plánování tras optických vláken a vizualizaci různých možností instalace.",
  },
  {
    question: "Co obsahuje stránka Data?",
    answer: "Stránka Data zobrazuje naměřená data z experimentů s optickými vlákny a umožňuje jejich analýzu pomocí grafů.",
  },
  {
    question: "Kde mohu změnit nastavení svého profilu?",
    answer: "Nastavení profilu můžete změnit na stránce Nastavení, kde můžete spravovat své osobní údaje a položky v historii exportovaných plánů.",
  }
];

export const plannerFaq = [
  {
    question: "Jak mohu začít plánovat?",
    answer: "Pro začátek plánování vyberte nástroj, který chcete použít. Můžete přidávat objekty jako jsou okna, dveře, servisní průchody a další objekty na plochu. Nebo si můžete vybrat mód pro kreslení stěny nebo její mazání.",
  },
  {
    question: "Jak mohu vymazat objekty?",
    answer: "Vyberte nástroj 'Smazat' a klikněte na objekty, které chcete odstranit.",
  },
  {
    question: "Jak mohu uložit svůj plán?",
    answer: "Název plánu zadejte do příslušného pole a klikněte na tlačítko 'Exportovat plán'. Váš plán bude uložen a můžete ho později načíst.",
  },
  {
    question: "Jak mohu načíst uložený plán?",
    answer: "Vyberte plán ze seznamu uložených plánů a klikněte na něj. Plán se automaticky načte a zobrazí.",
  },
  {
    question: "Jak mohu smazat aktuální plán?",
    answer: "Pro smazání aktuálního plánu klikněte na ikonu koše vedle názvu plánu. Tím se resetuje grid a nakreslený plán se smaže.",
  },
  {
    question: "Jak mohu nastavit omezení pro trasování vlákna?",
    answer: "Omezení pro trasování vlákna můžete nastavit v sekci 'Omezení pro trasování vlákna', kde můžete povolit nebo zakázat průchod objekty jako jsou dveře, okna a servisní průchody.",
  },
  {
    question: "Jak mohu naplánovat trasy vláken?",
    answer: "Trasy vláken můžete naplánovat kliknutím na tlačítko 'Naplánovat trasy'. Aplikace automaticky vypočítá a zobrazí možné trasy v půdorysu.",
  },
  {
    question: "Jak mohu smazat zobrazené trasy?",
    answer: "Zobrazené trasy můžete smazat kliknutím na tlačítko 'Smazat trasy'. Tím se trasy odstraní z půdorysu.",
  },
  {
    question: "Kde najdu seznam všech naplánovaných tras s jejich délkami?",
    answer: "Seznam všech naplánovaných tras s jejich délkami najdete v sekci 'Trasy vláken', kde jsou uvedeny všechny trasy, které jste plánovali.",
  },
  {
    question: "Jak mohu zvýraznit trasu vlákna?",
    answer: "Trasu vlákna můžete zvýraznit kliknutím na položku v sekci 'Trasy vláken'. Tím se zvýrazní trasa, kterou jste plánovali.",
  },
  {
    question: "Kde mohu spravovat všechny uložené plány?",
    answer: "Všechny uložené plány můžete spravovat na stránce Nastavení v sekci 'Historie', kde jsou uvedeny všechny plány, které jste uložili.",
  }
];

export const dataFaq = [
  {
    question: "Jak mohu analyzovat naměřená data?",
    answer: "Naměřená data můžete analyzovat pomocí grafů, které vizualizují vztah mezi poloměrem a napětím.",
  },
  {
    question: "Jaké jednotky jsou použity v grafech?",
    answer: "V grafech jsou použity centimetry (cm) pro poloměr, volty (V) pro napětí a decibely (dB) pro útlum.",
  }
];

export const settingsFaq = [
    {
      question: "Jak mohu změnit své uživatelské jméno?",
      answer: "Uživatelské jméno můžete změnit kliknutím na ikonu editovat vedle svého jména.",
    },
    {
      question: "Jak mohu změnit své jméno?",
      answer: "Jméno můžete změnit kliknutím na ikonu editovat vedle svého jména.",
    },
    {
      question: "Jak mohu změnit své příjmení?",
      answer: "Příjmení můžete změnit kliknutím na ikonu editovat vedle svého příjmení.",
    },
    {
      question: "Jak mohu změnit jazyk aplikace?",
      answer: "Jazyk aplikace můžete změnit kliknutím na ikonu editovat vedle lokalizace a výběrem požadovaného jazyka.",
    },
    {
      question: "Jak mohu smazat všechny záznamy v historii?",
      answer: "Všechny záznamy v historii můžete smazat kliknutím na tlačítko 'Smazat vše' v sekci historie.",
    },
    {
      question: "Jak mohu zobrazit velký náhled půdorysu v položce historie?",
      answer: "Velký náhled půdorysu můžete zobrazit kliknutím na obrázek náhledu v položce historie.",
    },
    {
      question: "Jak mohu upravit záznam v historii?",
      answer: "Záznam v historii můžete upravit kliknutím na ikonu editovat vedle příslušného záznamu.",
    },
    {
      question: "Jak mohu smazat položku v historii?",
      answer: "Položku v historii můžete smazat kliknutím na tlačítko 'Smazat' vedle příslušné položky.",
    }
];

export const profileFields = [
  { label: "settings.email", field: 'email' },
  { label: "settings.username", field: 'username' },
  { label: "settings.name", field: 'name' },
  { label: "settings.surname", field: 'surname' },
  { label: "settings.localization", field: 'localization' }
];

export const localizations = [
  { value: 'cs', label: 'CZ' },
  { value: 'en', label: 'EN' }
];