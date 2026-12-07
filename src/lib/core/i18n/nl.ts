/**
 * Dutch (Netherlands) UI strings.
 *
 * This is the reference language: its keys define the {@link Translations}
 * shape every other language file is checked against.
 */
export const nl = {
  // Search bar
  searchPlaceholder: "Zoek producten...",
  searchAriaLabel: "Zoek producten",
  searchButtonAriaLabel: "Zoeken",

  // Home page errors
  searchError: "Er is iets misgegaan. Probeer het later opnieuw.",
  categoriesLoadError: "Kan categorieën niet laden.",

  // Results view
  noResultsFor: "Geen resultaten gevonden voor",
  tryAnotherTerm: "Probeer een andere zoekterm",
  resultSingular: "resultaat",
  resultPlural: "resultaten",

  // Comparison prices
  perPieceUnit: "stuk",
  sortRelevance: "Relevant",
  sortComparisonPrice: "Prijs per kg/l",
  sortByLabel: "Sorteer",
  cheapestPerUnit: "Goedkoopst per {unit}",
  comparisonPriceFrom: "{price} vanaf {quantity}",
  comparisonUnitHeader: "Per {unit}",
  noComparisonPrice: "Zonder prijs per kg/l",
  findCheaperAlternative: "Goedkoper alternatief?",
  hideCheaperAlternatives: "Verberg alternatieven",
  noCheaperAlternative: "Geen vergelijkbaar product dat per {unit} minder kost.",
  cheaperAlternativesError: "Alternatieven laden mislukt.",
  cheaperBy: "{price} goedkoper",
  replaceInCart: "Vervang",
  replaceInCartAriaLabel: "Vervang door {name}",
  replaceInCartError: "Vervangen mislukt. Probeer het opnieuw.",

  // Product comparison
  compareAdd: "Vergelijk",
  compareAdded: "In vergelijking",
  compareFull: "Je vergelijkt al {count} producten. Haal er eerst een weg.",
  compareBar: "Vergelijk ({count})",
  compareTitle: "Producten vergelijken",
  compareEmpty: 'Nog niets om te vergelijken. Kies "Vergelijk" op een productpagina.',
  compareAddMore: "Kies nog een product om mee te vergelijken.",
  compareRemove: "Verwijder uit vergelijking",
  compareClear: "Leeg de lijst",
  compareLoadError: "Dit product kon niet geladen worden.",
  compareRowPrice: "Prijs",
  compareRowComparisonPrice: "Prijs per kg/l",
  compareRowUnitQuantity: "Inhoud",
  compareRowLabels: "Kenmerken",
  compareRowContains: "Bevat",
  compareRowMayContain: "Bevat mogelijk",
  compareRowNutrition: "Voedingswaarde",
  compareBestHint:
    "Groen is per regel de betere waarde: lager voor prijs, allergenen, energie, vet, suiker en zout, hoger voor eiwit en vezels.",

  // Login page
  loginTitle: "Inloggen",
  sessionExpired: "Je sessie is verlopen. Log opnieuw in.",
  enter2FACode: "Voer de verificatiecode in",
  verificationFailed: "Verificatie mislukt. Probeer het later opnieuw.",
  enterEmailAndPassword: "Vul je e-mailadres en wachtwoord in",
  loginFailed: "Inloggen mislukt. Probeer het later opnieuw.",
  enterToken: "Voer een token in",
  tokenVerifyFailed: "Kan token niet verifiëren. Probeer het later opnieuw.",
  smsSent: "Er is een verificatiecode naar je telefoon gestuurd via SMS.",
  verificationCodeLabel: "Verificatiecode",
  verificationCodePlaceholder: "Voer de code in",
  emailLabel: "E-mailadres",
  emailPlaceholder: "je-email@voorbeeld.nl",
  passwordLabel: "Wachtwoord",
  passwordPlaceholder: "Je wachtwoord",
  tokenPlaceholder: "Plak je token hier",
  hideToken: "Token verbergen",
  showToken: "Token tonen",
  verifyButton: "Verifiëren",
  loginButton: "Inloggen",
  howToGetToken: "Hoe krijg ik een auth token?",
  npmPackageUseBefore: "Gebruik de",
  npmPackageText: "npm package om in te loggen met je Picnic account:",
  copyAuthKeyBefore: "Kopieer de",
  copyAuthKeyAfter: "waarde en plak deze hierboven in.",
  whyAuthToken: "Waarom heb ik een auth token nodig?",
  whyAuthTokenBody:
    "Om veiligheidsredenen tonen we geen standaard inlogformulier met e-mailadres en wachtwoord. Een auth token zorgt ervoor dat je inloggegevens nooit via deze website worden verstuurd. Het token kan op elk moment worden ingetrokken zonder je wachtwoord te wijzigen.",
  isOfficialSite: "Is dit de officiële Picnic website?",
  isOfficialSiteBody:
    "Nee, dit is niet de officiële Picnic website. Dit is een onafhankelijk open-source project en is op geen enkele manier verbonden aan Picnic. Bekijk de broncode op",
  tokenInvalid: "Token is ongeldig. Probeer opnieuw.",
  credentialsInvalid: "E-mailadres of wachtwoord is onjuist. Probeer opnieuw.",
  twoFAInvalid: "Verificatiecode is onjuist. Probeer opnieuw.",
  apiUnreachable: "Kan niet verbinden met Picnic. Probeer het later opnieuw.",
  genericError: "Er is iets misgegaan. Probeer het later opnieuw.",
  loadingAriaLabel: "Laden",
  codeSnippetEmail: "je-email",
  codeSnippetPassword: "je-wachtwoord",

  // Cart
  emptyCartTitle: "Je winkelwagen is leeg",
  emptyCartText: "Voeg producten toe via de Picnic app of zoek iets op.",
  goToSearch: "Naar zoeken",
  cartTitle: "Winkelwagen",
  cartMutationError: "Er ging iets mis. Probeer het opnieuw.",
  cartLoadError: "Er is iets misgegaan. Probeer het later opnieuw.",
  cartOtherItems: "Overige producten",
  clearCartButton: "Winkelwagen leegmaken",
  clearCartError: "Kan winkelwagen niet leegmaken. Probeer het opnieuw.",
  clearCartConfirmTitle: "Winkelwagen leegmaken?",
  clearCartConfirmMessage: "Alle producten worden verwijderd uit je winkelwagen.",
  confirmButton: "Bevestigen",
  cancelButton: "Annuleren",

  // Checkout
  checkoutLabel: "Naar de kassa",
  checkoutDeepLinkCountry: "nl",
  checkoutPageTitle: "Afrekenen",
  checkoutLoadError: "Kon checkout niet laden.",
  checkoutContinueButton: "Doorgaan naar betaling",
  checkoutProcessing: "Bezig…",
  checkoutStartError: "Kon checkout niet starten.",
  checkoutPaymentError: "Kon betaling niet starten.",
  checkoutPaymentTitle: "Betaalgegevens",
  checkoutOrderTotal: "Totaal",
  checkoutExpires: "Geldig tot",
  checkoutPayButton: "Naar de bank",
  checkoutReturnTitle: "Betaling afronden",
  checkoutMissingSession: "Geen actieve betalingssessie gevonden.",
  checkoutPollingMessage: "We controleren je betaling…",
  checkoutStatusLabel: "Status",
  checkoutCancelPaymentButton: "Betaling annuleren",
  checkoutStatusError: "Kon betalingsstatus niet ophalen.",
  checkoutConfirmError: "Kon bestelling niet bevestigen.",
  checkoutCancelError: "Kon betaling niet annuleren.",
  checkoutMinimumNotMet: "Minimale bestelwaarde nog niet bereikt.",

  // Delivery slot picker
  pickerTitle: "Kies je bezorgmoment",
  freeDeliveryLabel: "Altijd gratis bezorgd!",
  selectedSectionLabel: "Geselecteerd door jou",
  otherMomentLabel: "Of kies een ander moment",
  greenChoiceLabel: "Groenste keuze voor jouw buurt",
  noSlotsLabel: "Geen bezorgmomenten beschikbaar.",
  closeAriaLabel: "Sluiten",
  retryLabel: "Opnieuw proberen",
  tapToChoose: "Tik om te kiezen",

  // Order summary
  depositBag: "Statiegeld tasje",
  depositBottle: "Statiegeld fles",
  depositGeneric: "Statiegeld",
  orderSummaryTitle: "Besteloverzicht",
  itemsLabel: "Artikelen",
  minimumOrderLabel: "Minimale bestelwaarde",
  totalLabel: "Totaal",
  cartPromoLabel: "Actie",
  cartDeliveryLabel: "Bezorging",
  cartDeliveryFree: "Gratis",

  // Quantity stepper
  removeOneAriaLabel: "Verwijder 1",
  addOneAriaLabel: "Voeg 1 toe",

  // Savings label
  savedSuffix: "bespaard",

  // Product card
  addToCartAriaLabel: "Toevoegen aan winkelwagen",
  addToCartButton: "In mandje",
  inCartLabel: "in mandje",
  bundleFromLabel: "Vanaf",
  similarProductsTitle: "Vergelijkbare producten",
  descriptionTitle: "Beschrijving",

  // Section nav bar
  sectionNavGoTo: "Ga naar",

  // Category products view
  backButton: "Terug",
  breadcrumbLabel: "Navigatiepad",
  noProductsInCategory: "Geen producten gevonden in deze categorie.",
  productSingular: "product",
  productPlural: "producten",

  // Pages
  defaultPageTitle: "Producten",
  noPageSpecified: "Geen pagina opgegeven.",
  productsLoadError: "Kan producten niet laden.",

  // Cookbook
  cookbookTitle: "Alle recepten",
  cookbookFeatured: "Uitgelicht",
  cookbookSaved: "Opgeslagen recepten",
  cookbookSearchPlaceholder: "Zoek op recept of ingrediënt...",
  cookbookLoadError: "Recepten konden niet worden geladen.",
  noRecipes: "Geen recepten gevonden.",
  cookingTimeMinutes: "min",
  cookbookCategoryLabel: "Categorie",
  recipeSave: "Recept opslaan",
  recipeUnsave: "Recept niet meer opslaan",
  recipeSaveError: "Recept kon niet worden opgeslagen.",
  mealPlanSelectAll: "Alles selecteren",
  mealPlanDays: "dagen",
  mealPlanGenerate: "Plan genereren",
  mealPlanContinue: "verder plannen",
  mealPlanNotEnoughRecipes:
    "Slechts {available} van de {requested} recepten beschikbaar in de gekozen categorieën — plan beperkt tot {available} dagen.",
  mealPlanPeople: "personen",
  mealPlanConfirmLabel: "Recept behouden in plan",
  mealPlanAddLabel: "Recept aan plan toevoegen",
  mealPlanSelectAllRecipes: "Alle recepten selecteren",
  mealPlanPageTitle: "Receptenplanning",
  mealPlanContinueDisabledHint:
    "Verhoog het aantal dagen of vink een recept uit om verder te plannen",
  mealPlanRecent: "Recent voedingsplan",
  mealPlanClear: "Plan wissen",
  mealPlanExport: "Exporteren",
  mealPlanImport: "Importeren",
  mealPlanImportInvalid: "Dit bestand is geen geldig voedingsplan.",
  mealPlanImportReplaceTitle: "Huidig plan vervangen?",
  mealPlanImportReplaceMessage:
    "Het huidige plan met {current} recepten wordt vervangen door het geïmporteerde plan met {imported} recepten.",
  mealPlanImportReplaceConfirm: "Vervangen",
  mealPlanImported: "Plan met {count} recepten geïmporteerd.",
  mealPlanViewShoppingList: "Boodschappenlijst bekijken",
  mealPlanPackagesSaved: "{n} verpakkingen bespaard",
  mealPlanSharedWith: "Ook gebruikt in {recipe}",
  mealPlanAddAllToCart: "Alles toevoegen aan winkelmandje",
  mealPlanAddingToCart: "Toevoegen...",
  mealPlanAddedToCart: "Toegevoegd!",
  mealPlanGenerateError: "Het plan kon niet worden gegenereerd.",
  mealPlanRateLimited: "Te veel verzoeken. Wacht een minuutje en probeer opnieuw.",
  mealPlanShoppingListTitle: "Boodschappenlijst",
  mealPlanShoppingListError: "Boodschappenlijst kon niet worden geladen.",
  mealPlanTotal: "Totaal",

  // Auth
  signOut: "Uitloggen",

  // App navigation
  navMainAriaLabel: "Hoofdnavigatie",
  navDiscover: "Ontdek",
  navFavorites: "Favorieten",
  navCooking: "Koken",
  navSearch: "Zoeken",
  navCart: "Mandje",
  navAccount: "Account",
  closeLabel: "Sluiten",

  // Account panel
  accountParcels: "Pakketservice",
  accountFamilyAccount: "Mijn {highlight}",
  accountFamilyAccountHighlight: "Family-account",
  accountFamilyBadge: "Family",
  accountLoyaltyPrograms: "Spaarprogramma's",
  accountWallet: "Portemonnee",
  accountFriends: "Vriendenkorting",
  accountReminders: "Boodschappenwekker",
  accountSupport: "Klantenservice",
  accountFaq: "Veelgestelde vragen",
  comingSoon: "Binnenkort",

  // Discover (the home page)
  discoverTitle: "Ontdek",
  discoverLoadError: "Ontdek kon niet worden geladen.",
  personalPromotionsRemaining: "Kies nog {count} persoonlijke acties",
  carouselPrevious: "Vorige",
  carouselNext: "Volgende",
  seeAll: "Bekijk alles",
  showAll: "Toon alles",
  showLess: "Toon minder",

  // Favorites
  favoritesTitle: "Favorieten",
  favoritesLoadError: "Favorieten konden niet worden geladen.",
  favoritesEmpty: "Nog geen favorieten. Producten die je bestelt verschijnen hier.",

  // Promotions
  promotionsTitle: "Aanbiedingen",
  promotionsLoadError: "Aanbiedingen konden niet worden geladen.",
  promotionsEmpty: "Er zijn nu geen aanbiedingen.",

  // Recipe detail
  recipeIngredients: "Ingrediënten",
  recipeSteps: "Bereiding",
  recipePortions: "Personen",
  recipeAddToCart: "Alle ingrediënten toevoegen",
  recipeAddingToCart: "Wordt toegevoegd...",
  recipeAddedToCart: "Toegevoegd!",
  recipeCondiments: "Heb je waarschijnlijk al",
  recipeLoadError: "Recept kon niet worden geladen.",
  recipePricePerServing: "per portie",
  recipePriceTotal: "totaal",
  recipeAllergens: "Bevat",
  recipeMayContain: "Kan bevatten",
  recipeEditIngredient: "Ingrediënt aanpassen",
  recipeEditSave: "Opslaan",
  recipeEditSaving: "Opslaan...",
  recipeEditCancel: "Annuleren",
  recipeEditLoadError: "Alternatieven konden niet worden geladen.",
  recipeEditSaveError: "Ingrediënt kon niet worden aangepast.",
  recipeEditUnavailable: "Niet meer leverbaar",
  recipeNutrition: "Voedingswaarde",

  // Toast / error view
  dismissAriaLabel: "Sluiten",
  retryButton: "Opnieuw proberen",

  // Generic error page
  errorHeading: "Er is iets misgegaan",
  errorUnexpected: "Een onverwachte fout is opgetreden.",
  errorRetry: "Probeer opnieuw",

  // Category page
  categoryFallbackTitle: "Categorie",
  subcategoriesLoadError: "Kan subcategorieën niet laden.",

  // Token login label
  authTokenLabel: "Picnic Auth-token",

  // Search results count
  resultFor: "voor",

  // Allergen badges
  allergenTitle: "Allergenen",

  // Deliveries
  deliveriesTitle: "Bestellingen",
  deliveriesNavLabel: "Bestellingen",
  deliveriesTabAll: "Alle",
  deliveriesEmptyAll: "Nog geen bestellingen.",
  deliveriesTabCurrent: "Actueel",
  deliveriesTabCompleted: "Afgerond",
  deliveriesTabCancelled: "Geannuleerd",
  deliveriesEmptyCurrent: "Geen actieve bestellingen.",
  deliveriesEmptyCompleted: "Geen afgeronde bestellingen.",
  deliveriesEmptyCancelled: "Geen geannuleerde bestellingen.",
  deliveriesLoadError: "Bestellingen konden niet worden geladen.",
  deliveriesLiveTrack: "Live volgen",
  deliveriesOrdersLabel: "bestellingen",
  deliveriesStatusCurrent: "Actief",
  deliveriesStatusCompleted: "Afgerond",
  deliveriesStatusCancelled: "Geannuleerd",
  deliveriesStatusPlanned: "Gepland",
  deliveriesStatusEnRoute: "Onderweg",
  deliveriesStatusDelivered: "Bezorgd",
  deliveriesDetailTitle: "Bestelling",
  deliveriesDetailLoadError: "Bestelling kon niet worden geladen.",
  deliveriesWindowTitle: "Bezorgmoment",
  deliveriesPaymentTitle: "Betaling",
  deliveriesPaymentType: "Betaalmethode",
  deliveriesReturnedContainers: "Teruggebracht statiegeld",
  deliveriesCancelButton: "Bestelling annuleren",
  deliveriesCancelConfirmTitle: "Bestelling annuleren?",
  deliveriesCancelConfirmMessage: "Weet je zeker dat je deze bestelling wilt annuleren?",
  deliveriesCancelSuccess: "Bestelling geannuleerd.",
  deliveriesCancelError: "Annuleren mislukt. Probeer het opnieuw.",
  deliveriesRateTitle: "Beoordeel je bezorging",
  deliveriesRateSubmit: "Beoordeling versturen",
  deliveriesRateSuccess: "Bedankt voor je beoordeling!",
  deliveriesRateError: "Beoordeling kon niet worden verstuurd.",
  deliveriesRateAlready: "Deze bestelling is al beoordeeld.",
  deliveriesInvoiceButton: "Factuur opnieuw versturen",
  deliveriesInvoiceSuccess: "Factuur is per e-mail verstuurd.",
  deliveriesInvoiceError: "Factuur kon niet worden verstuurd.",
  parcelsLoadError: "Pakketten konden niet worden geladen.",
  parcelsEmpty: "Je hebt nog geen pakketjes aangemeld.",
  parcelCopyShipmentNumber: "Zendingsnummer kopiëren",

  // Wallet
  walletLoadError: "Portemonnee kon niet worden geladen.",
  walletPaymentTitle: "Betaling",
  walletViewReceipt: "Bekijk volledige bonnetje",
  walletReturnedDeposits: "Statiegeld retour",
  walletPaidOn: "Betaald op {date}",
  walletRefundedOn: "Terugbetaald op {date}",
  walletSubstitution: "Vervanging",
  walletYourPaymentMethod: "Jouw betaalmethode",
  walletNoPaymentMethod: "Je hebt nog geen betaalmethode.",

  // Vriendenkorting
  referralLoadError: "Je vriendenkortingscode kon niet worden geladen.",
  familyLoadError: "Je Family-account kon niet worden geladen.",
  referralBodyBefore: "Gebruiken je vrienden of buren jouw code bij hun",
  referralBodyBold: "eerste bestelling",
  referralBodyAfter: "? Dan verdienen jullie allebei {amount}!",
  referralShare: "Deel je code",
  referralShareText:
    "Gebruik mijn code {code} bij je eerste bestelling bij Picnic en krijg {amount} korting.",
  referralCopied: "Link gekopieerd!",
  referralTerms: "Actievoorwaarden",

  // Boodschappenwekker
  reminderSubtitle: "Vergeet nooit meer op tijd te bestellen. Stel je eigen Picnic-moment in.",
  reminderPerDevice:
    "De Boodschappenwekker stel je in de Picnic-app in. Hij hoort bij het apparaat waarop je hem instelt, dus je krijgt de melding alleen daar. Daarom kun je hem hier niet bekijken of instellen.",

  deliveriesTrackingDriver: "Bezorger",
  deliveriesTrackingEta: "Verwachte aankomst",
  deliveriesTrackingNoMap: "Live routekaart is nog niet beschikbaar.",
  deliveriesTrackingLoading: "Tracking laden...",
} as const;
