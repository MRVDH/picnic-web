import type { Translations } from "@/lib/core/i18n/types";

/** French (France) UI strings. */
export const fr = {
  // Search bar
  searchPlaceholder: "Rechercher des produits...",
  searchAriaLabel: "Rechercher des produits",
  searchButtonAriaLabel: "Rechercher",

  // Home page errors
  searchError: "Une erreur s'est produite. Veuillez réessayer plus tard.",
  categoriesLoadError: "Impossible de charger les catégories.",

  // Results view
  noResultsFor: "Aucun résultat trouvé pour",
  tryAnotherTerm: "Essayez un autre terme de recherche",
  resultSingular: "résultat",
  resultPlural: "résultats",

  // Comparison prices
  perPieceUnit: "pièce",
  sortRelevance: "Pertinence",
  sortComparisonPrice: "Prix au kg/l",
  sortByLabel: "Trier",
  cheapestPerUnit: "Le moins cher au {unit}",
  comparisonPriceFrom: "{price} dès {quantity}",
  comparisonUnitHeader: "Au {unit}",
  noComparisonPrice: "Sans prix au kg/l",
  findCheaperAlternative: "Alternative moins chère ?",
  hideCheaperAlternatives: "Masquer les alternatives",
  noCheaperAlternative: "Aucun produit similaire moins cher au {unit}.",
  cheaperAlternativesError: "Impossible de charger les alternatives.",
  cheaperBy: "{price} de moins",
  replaceInCart: "Remplacer",
  replaceInCartAriaLabel: "Remplacer par {name}",
  replaceInCartError: "Le remplacement a échoué. Veuillez réessayer.",

  // Product comparison
  compareAdd: "Comparer",
  compareAdded: "Dans la comparaison",
  compareFull: "Vous comparez déjà {count} produits. Retirez-en un d'abord.",
  compareBar: "Comparer ({count})",
  compareTitle: "Comparer des produits",
  compareEmpty: 'Rien à comparer pour l\'instant. Choisissez "Comparer" sur une page produit.',
  compareAddMore: "Choisissez encore un produit à comparer.",
  compareRemove: "Retirer de la comparaison",
  compareClear: "Vider la liste",
  compareLoadError: "Impossible de charger ce produit.",
  compareRowPrice: "Prix",
  compareRowComparisonPrice: "Prix au kg/l",
  compareRowUnitQuantity: "Contenance",
  compareRowLabels: "Caractéristiques",
  compareRowContains: "Contient",
  compareRowMayContain: "Peut contenir",
  compareRowNutrition: "Valeurs nutritionnelles",
  compareBestHint:
    "En vert, la meilleure valeur de chaque ligne : plus bas pour le prix, les allergènes, l'énergie, les graisses, le sucre et le sel, plus haut pour les protéines et les fibres.",

  // Login page
  loginTitle: "Connexion",
  sessionExpired: "Votre session a expiré. Veuillez vous reconnecter.",
  enter2FACode: "Saisissez le code de vérification",
  verificationFailed: "Échec de la vérification. Veuillez réessayer plus tard.",
  enterEmailAndPassword: "Saisissez votre adresse e-mail et votre mot de passe",
  loginFailed: "Échec de la connexion. Veuillez réessayer plus tard.",
  enterToken: "Saisissez un token",
  tokenVerifyFailed: "Impossible de vérifier le token. Veuillez réessayer plus tard.",
  smsSent: "Un code de vérification a été envoyé sur votre téléphone par SMS.",
  verificationCodeLabel: "Code de vérification",
  verificationCodePlaceholder: "Saisissez le code",
  emailLabel: "Adresse e-mail",
  emailPlaceholder: "votre-email@exemple.fr",
  passwordLabel: "Mot de passe",
  passwordPlaceholder: "Votre mot de passe",
  tokenPlaceholder: "Collez votre token ici",
  hideToken: "Masquer le token",
  showToken: "Afficher le token",
  verifyButton: "Vérifier",
  loginButton: "Se connecter",
  howToGetToken: "Comment obtenir un token d'authentification ?",
  npmPackageUseBefore: "Utilisez le",
  npmPackageText: "package npm pour vous connecter avec votre compte Picnic :",
  copyAuthKeyBefore: "Copiez la valeur",
  copyAuthKeyAfter: "et collez-la ci-dessus.",
  whyAuthToken: "Pourquoi ai-je besoin d'un token d'authentification ?",
  whyAuthTokenBody:
    "Pour des raisons de sécurité, nous n'affichons pas de formulaire de connexion standard avec adresse e-mail et mot de passe. Un token d'authentification garantit que vos identifiants ne sont jamais transmis via ce site. Le token peut être révoqué à tout moment sans changer votre mot de passe.",
  isOfficialSite: "Est-ce le site officiel de Picnic ?",
  isOfficialSiteBody:
    "Non, ce n'est pas le site officiel de Picnic. Il s'agit d'un projet open source indépendant qui n'est en aucune façon affilié à Picnic. Consultez le code source sur",
  tokenInvalid: "Le token est invalide. Veuillez réessayer.",
  credentialsInvalid: "Adresse e-mail ou mot de passe incorrect. Veuillez réessayer.",
  twoFAInvalid: "Le code de vérification est incorrect. Veuillez réessayer.",
  apiUnreachable: "Impossible de se connecter à Picnic. Veuillez réessayer plus tard.",
  genericError: "Une erreur s'est produite. Veuillez réessayer plus tard.",
  loadingAriaLabel: "Chargement",
  codeSnippetEmail: "votre-email",
  codeSnippetPassword: "votre-mot-de-passe",

  // Cart
  emptyCartTitle: "Votre panier est vide",
  emptyCartText: "Ajoutez des produits via l'application Picnic ou recherchez quelque chose.",
  goToSearch: "Aller à la recherche",
  cartTitle: "Panier",
  cartMutationError: "Une erreur s'est produite. Veuillez réessayer.",
  cartLoadError: "Une erreur s'est produite. Veuillez réessayer plus tard.",
  cartOtherItems: "Autres produits",
  clearCartButton: "Vider le panier",
  clearCartError: "Impossible de vider le panier. Veuillez réessayer.",
  clearCartConfirmTitle: "Vider le panier ?",
  clearCartConfirmMessage: "Tous les produits seront supprimés de votre panier.",
  confirmButton: "Confirmer",
  cancelButton: "Annuler",

  // Checkout
  checkoutLabel: "Passer à la caisse",
  checkoutDeepLinkCountry: "fr",
  checkoutPageTitle: "Paiement",
  checkoutLoadError: "Impossible de charger le paiement.",
  checkoutContinueButton: "Continuer vers le paiement",
  checkoutProcessing: "Traitement…",
  checkoutStartError: "Impossible de démarrer le paiement.",
  checkoutPaymentError: "Impossible de lancer le paiement.",
  checkoutPaymentTitle: "Informations de paiement",
  checkoutOrderTotal: "Total",
  checkoutExpires: "Valable jusqu'au",
  checkoutPayButton: "Vers la banque",
  checkoutReturnTitle: "Finaliser le paiement",
  checkoutMissingSession: "Aucune session de paiement active trouvée.",
  checkoutPollingMessage: "Nous vérifions votre paiement…",
  checkoutStatusLabel: "Statut",
  checkoutCancelPaymentButton: "Annuler le paiement",
  checkoutStatusError: "Impossible de récupérer le statut du paiement.",
  checkoutConfirmError: "Impossible de confirmer la commande.",
  checkoutCancelError: "Impossible d'annuler le paiement.",
  checkoutMinimumNotMet: "Montant minimum de commande non atteint.",

  // Delivery slot picker
  pickerTitle: "Choisissez votre créneau de livraison",
  freeDeliveryLabel: "Toujours livré gratuitement !",
  selectedSectionLabel: "Sélectionné par vous",
  otherMomentLabel: "Ou choisissez un autre moment",
  greenChoiceLabel: "Choix le plus écologique pour votre quartier",
  noSlotsLabel: "Aucun créneau de livraison disponible.",
  closeAriaLabel: "Fermer",
  retryLabel: "Réessayer",
  tapToChoose: "Appuyez pour choisir",

  // Order summary
  depositBag: "Consigne sac",
  depositBottle: "Consigne bouteille",
  depositGeneric: "Consigne",
  orderSummaryTitle: "Récapitulatif de la commande",
  itemsLabel: "Articles",
  minimumOrderLabel: "Montant minimum de commande",
  totalLabel: "Total",
  cartPromoLabel: "Promo",
  cartDeliveryLabel: "Livraison",
  cartDeliveryFree: "Gratuit",

  // Quantity stepper
  removeOneAriaLabel: "Retirer 1",
  addOneAriaLabel: "Ajouter 1",

  // Savings label
  savedSuffix: "économisé",

  // Product card
  addToCartAriaLabel: "Ajouter au panier",
  addToCartButton: "Au panier",
  inCartLabel: "dans le panier",
  bundleFromLabel: "À partir de",
  similarProductsTitle: "Produits similaires",
  descriptionTitle: "Description",

  // Section nav bar
  sectionNavGoTo: "Aller à",

  // Category products view
  backButton: "Retour",
  breadcrumbLabel: "Fil d'Ariane",
  noProductsInCategory: "Aucun produit trouvé dans cette catégorie.",
  productSingular: "produit",
  productPlural: "produits",

  // Pages
  defaultPageTitle: "Produits",
  noPageSpecified: "Aucune page spécifiée.",
  productsLoadError: "Impossible de charger les produits.",

  // Cookbook
  cookbookTitle: "Toutes les recettes",
  cookbookFeatured: "À la une",
  cookbookSaved: "Recettes enregistrées",
  cookbookSearchPlaceholder: "Rechercher une recette ou un ingrédient...",
  cookbookLoadError: "Impossible de charger les recettes.",
  noRecipes: "Aucune recette trouvée.",
  cookingTimeMinutes: "min",
  cookbookCategoryLabel: "Catégorie",
  recipeSave: "Enregistrer la recette",
  recipeUnsave: "Ne plus enregistrer la recette",
  recipeSaveError: "La recette n'a pas pu être enregistrée.",
  mealPlanSelectAll: "Tout sélectionner",
  mealPlanDays: "jours",
  mealPlanGenerate: "Générer le plan",
  mealPlanContinue: "continuer la planification",
  mealPlanNotEnoughRecipes:
    "Seulement {available} recette(s) sur {requested} disponibles dans les catégories sélectionnées — plan limité à {available} jour(s).",
  mealPlanPeople: "personnes",
  mealPlanConfirmLabel: "Garder cette recette dans le plan",
  mealPlanAddLabel: "Ajouter cette recette au plan",
  mealPlanSelectAllRecipes: "Sélectionner toutes les recettes",
  mealPlanPageTitle: "Planification des recettes",
  mealPlanContinueDisabledHint:
    "Augmentez le nombre de jours ou décochez une recette pour continuer",
  mealPlanRecent: "Plan de repas récent",
  mealPlanClear: "Effacer le plan",
  mealPlanExport: "Exporter",
  mealPlanImport: "Importer",
  mealPlanImportInvalid: "Ce fichier n'est pas un plan de repas valide.",
  mealPlanImportReplaceTitle: "Remplacer le plan actuel ?",
  mealPlanImportReplaceMessage:
    "Le plan actuel de {current} recettes sera remplacé par le plan importé de {imported} recettes.",
  mealPlanImportReplaceConfirm: "Remplacer",
  mealPlanImported: "Plan de {count} recettes importé.",
  mealPlanViewShoppingList: "Voir la liste de courses",
  mealPlanPackagesSaved: "{n} emballages économisés",
  mealPlanSharedWith: "Aussi utilisé dans {recipe}",
  mealPlanAddAllToCart: "Tout ajouter au panier",
  mealPlanAddingToCart: "Ajout en cours…",
  mealPlanAddedToCart: "Ajouté !",
  mealPlanGenerateError: "Le plan n'a pas pu être généré.",
  mealPlanRateLimited: "Trop de requêtes. Patiente un instant et réessaie.",
  mealPlanShoppingListTitle: "Liste de courses",
  mealPlanShoppingListError: "La liste de courses n'a pas pu être chargée.",
  mealPlanTotal: "Total",

  // Auth
  signOut: "Se déconnecter",

  // App navigation
  navMainAriaLabel: "Navigation principale",
  navDiscover: "Découvrir",
  navFavorites: "Favoris",
  navCooking: "Cuisine",
  navSearch: "Recherche",
  navCart: "Panier",
  navAccount: "Compte",
  closeLabel: "Fermer",

  // Account panel
  accountParcels: "Service colis",
  accountFamilyAccount: "Mon {highlight}",
  accountFamilyAccountHighlight: "compte Family",
  accountFamilyBadge: "Family",
  accountLoyaltyPrograms: "Programmes de fidélité",
  accountWallet: "Portefeuille",
  accountFriends: "Parrainage",
  accountReminders: "Rappel courses",
  accountSupport: "Service client",
  accountFaq: "Questions fréquentes",
  comingSoon: "Bientôt",

  // Discover (the home page)
  discoverTitle: "Découvrir",
  discoverLoadError: "Impossible de charger Découvrir.",
  personalPromotionsRemaining: "Choisis encore {count} promotions personnelles",
  carouselPrevious: "Précédent",
  carouselNext: "Suivant",
  seeAll: "Tout voir",
  showAll: "Tout afficher",
  showLess: "Afficher moins",

  // Favorites
  favoritesTitle: "Favoris",
  favoritesLoadError: "Impossible de charger les favoris.",
  favoritesEmpty: "Pas encore de favoris. Les produits que vous commandez apparaîtront ici.",

  // Promotions
  promotionsTitle: "Promotions",
  promotionsLoadError: "Impossible de charger les promotions.",
  promotionsEmpty: "Aucune promotion pour le moment.",

  // Recipe detail
  recipeIngredients: "Ingrédients",
  recipeSteps: "Préparation",
  recipePortions: "Personnes",
  recipeAddToCart: "Ajouter tous les ingrédients",
  recipeAddingToCart: "Ajout en cours...",
  recipeAddedToCart: "Ajouté !",
  recipeCondiments: "Vous avez probablement déjà",
  recipeLoadError: "Impossible de charger la recette.",
  recipePricePerServing: "par portion",
  recipePriceTotal: "total",
  recipeAllergens: "Contient",
  recipeMayContain: "Peut contenir",
  recipeEditIngredient: "Modifier l'ingrédient",
  recipeEditSave: "Enregistrer",
  recipeEditSaving: "Enregistrement...",
  recipeEditCancel: "Annuler",
  recipeEditLoadError: "Impossible de charger les alternatives.",
  recipeEditSaveError: "Impossible de modifier l'ingrédient.",
  recipeEditUnavailable: "Produit plus disponible",
  recipeNutrition: "Valeurs nutritionnelles",

  // Toast / error view
  dismissAriaLabel: "Fermer",
  retryButton: "Réessayer",

  // Generic error page
  errorHeading: "Une erreur s'est produite",
  errorUnexpected: "Une erreur inattendue s'est produite.",
  errorRetry: "Réessayer",

  // Category page
  categoryFallbackTitle: "Catégorie",
  subcategoriesLoadError: "Impossible de charger les sous-catégories.",

  // Token login label
  authTokenLabel: "Token d'authentification Picnic",

  // Search results count
  resultFor: "pour",

  // Allergen badges
  allergenTitle: "Allergènes",

  // Deliveries
  deliveriesTitle: "Commandes",
  deliveriesNavLabel: "Commandes",
  deliveriesTabAll: "Toutes",
  deliveriesEmptyAll: "Aucune commande pour l'instant.",
  deliveriesTabCurrent: "En cours",
  deliveriesTabCompleted: "Terminées",
  deliveriesTabCancelled: "Annulées",
  deliveriesEmptyCurrent: "Aucune commande en cours.",
  deliveriesEmptyCompleted: "Aucune commande terminée.",
  deliveriesEmptyCancelled: "Aucune commande annulée.",
  deliveriesLoadError: "Impossible de charger les commandes.",
  deliveriesLiveTrack: "Suivre en direct",
  deliveriesOrdersLabel: "commandes",
  deliveriesStatusCurrent: "En cours",
  deliveriesStatusCompleted: "Terminée",
  deliveriesStatusCancelled: "Annulée",
  deliveriesStatusPlanned: "Planifiée",
  deliveriesStatusEnRoute: "En route",
  deliveriesStatusDelivered: "Livrée",
  deliveriesDetailTitle: "Commande",
  deliveriesDetailLoadError: "Impossible de charger la commande.",
  deliveriesWindowTitle: "Créneau de livraison",
  deliveriesPaymentTitle: "Paiement",
  deliveriesPaymentType: "Mode de paiement",
  deliveriesReturnedContainers: "Consignes retournées",
  deliveriesCancelButton: "Annuler la commande",
  deliveriesCancelConfirmTitle: "Annuler la commande ?",
  deliveriesCancelConfirmMessage: "Voulez-vous vraiment annuler cette commande ?",
  deliveriesCancelSuccess: "Commande annulée.",
  deliveriesCancelError: "Échec de l'annulation. Veuillez réessayer.",
  deliveriesRateTitle: "Évaluez votre livraison",
  deliveriesRateSubmit: "Envoyer l'évaluation",
  deliveriesRateSuccess: "Merci pour votre évaluation !",
  deliveriesRateError: "Impossible d'envoyer l'évaluation.",
  deliveriesRateAlready: "Cette commande a déjà été évaluée.",
  deliveriesInvoiceButton: "Renvoyer la facture",
  deliveriesInvoiceSuccess: "Facture envoyée par e-mail.",
  deliveriesInvoiceError: "Impossible d'envoyer la facture.",
  parcelsLoadError: "Impossible de charger les colis.",
  parcelsEmpty: "Vous n'avez encore déclaré aucun colis.",
  parcelCopyShipmentNumber: "Copier le numéro d'envoi",

  // Wallet
  walletLoadError: "Impossible de charger le porte-monnaie.",
  walletPaymentTitle: "Paiement",
  walletViewReceipt: "Voir le ticket complet",
  walletReturnedDeposits: "Consigne rendue",
  walletPaidOn: "Payé le {date}",
  walletRefundedOn: "Remboursé le {date}",
  walletSubstitution: "Remplacement",
  walletYourPaymentMethod: "Votre moyen de paiement",
  walletNoPaymentMethod: "Vous n'avez pas encore de moyen de paiement.",

  // Vriendenkorting
  referralLoadError: "Impossible de charger votre code de parrainage.",
  familyLoadError: "Impossible de charger votre compte Family.",
  referralBodyBefore: "Vos amis ou voisins utilisent votre code lors de leur",
  referralBodyBold: "première commande",
  referralBodyAfter: " ? Vous gagnez alors tous les deux {amount} !",
  referralShare: "Partager votre code",
  referralShareText:
    "Utilisez mon code {code} lors de votre première commande Picnic et recevez {amount} de réduction.",
  referralCopied: "Lien copié !",
  referralTerms: "Conditions de l'offre",

  // Boodschappenwekker
  reminderSubtitle: "N'oubliez plus jamais de commander à temps. Choisissez votre moment Picnic.",
  reminderPerDevice:
    "Le rappel de courses se règle dans l'application Picnic. Il est lié à l'appareil sur lequel vous le réglez, et vous ne recevez la notification que sur cet appareil. C'est pourquoi vous ne pouvez pas le voir ni le régler ici.",

  deliveriesTrackingDriver: "Livreur",
  deliveriesTrackingEta: "Arrivée prévue",
  deliveriesTrackingNoMap: "Carte en direct pas encore disponible.",
  deliveriesTrackingLoading: "Chargement du suivi...",
} satisfies Translations;
