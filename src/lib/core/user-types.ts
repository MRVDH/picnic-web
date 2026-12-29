/** One entry of the account menu, in the order the app shows it. */
export type ProfileMenuItem = {
  /** Picnic's id for the entry, e.g. "orders" or "parcels". Labels are ours, keyed by this id. */
  id: string;
  /** The app deep link the entry opens. */
  deepLink: string | null;
};

/** Profile summary and account menu shown in the account panel. */
export type ProfileData = {
  name: string;
  /** Street and house number, e.g. "Dorpsstraat 1". Empty when unknown. */
  addressLine: string;
  avatarUrl: string | null;
  /** Whether the user has a Family membership (shown as a badge on the avatar). */
  hasMembership: boolean;
  menu: ProfileMenuItem[];
};

export type ProfileApiResponse = ProfileData;

/** The user's Vriendenkorting (member-get-member) code, from /profile-menu. */
export type ReferralData = {
  /** e.g. "MAAR3267". */
  code: string;
  /** What the friend gets on their first order, in cents. */
  inviteeValue: number;
  /** What the user gets per friend, in cents. */
  inviterValue: number;
  /** Link the app shares, e.g. "https://picnic.app/nl/vriendenkorting/MAAR3267". */
  shareUrl: string | null;
};

export type ReferralApiResponse = ReferralData;

/** A text from the Family page, with the styling Picnic sends for it. */
export type FamilyText = {
  text: string;
  size: number | null;
  color: string | null;
  /** CSS font weight (400–700), or null when Picnic sends none. */
  weight: number | null;
};

/** One info row in the account section, e.g. the plan and its price, or the renewal date. */
export type FamilyInfoGroup = { texts: FamilyText[] };

/** The Mijn Family-account page (my-family-account). */
export type FamilyPageData = {
  /** "Bespaard met Family" (as separate texts, to keep the highlight) and the amount. */
  savings: { title: FamilyText[]; amount: string } | null;
  /** The banner that suggests another plan. */
  upgrade: {
    title: FamilyText;
    subtitle: FamilyText | null;
    backgroundColor: string | null;
  } | null;
  benefits: FamilyText[];
  account: { heading: FamilyText; groups: FamilyInfoGroup[] } | null;
};

export type FamilyApiResponse = FamilyPageData;

/** The user's avatar and Picnic's characters to choose from. */
export type AvatarData = {
  currentUrl: string;
  isDefault: boolean;
  options: { id: string; name: string; url: string }[];
};

/** What an access code opens, per building type. */
export const ACCESS_CODE_TYPES = {
  HOUSE: ["HOUSE"],
  APARTMENT: ["GATE", "FIRST_DOOR", "SECOND_DOOR", "ELEVATOR"],
} as const;

/** The details that help the driver find the front door ("Adresgegevens"). */
export type AddressDetails = {
  buildingType: "HOUSE" | "APARTMENT";
  buildingName: string;
  /** 0 is the ground floor. */
  floor: number | null;
  apartmentNumber: string;
  elevator: boolean | null;
  intercom: string;
  /** Codes by what they open, see ACCESS_CODE_TYPES. */
  accessCodes: Record<string, string>;
  instruction: string;
};

export type AddressDetailsData = {
  details: AddressDetails;
  /** The fields Picnic asks for in the user's country, by Picnic's names, e.g. "intercom". */
  fields: string[];
};
