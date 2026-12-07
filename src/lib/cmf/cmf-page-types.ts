import type PicnicClient from "picnic-api";

/**
 * A page of Picnic's content engine (CMF), such as the home page and the theme pages, as
 * picnic-api reads it: sections with an optional title and blocks of items.
 */
export type CmfPage = PicnicClient.Types.app.CmfPage;
export type CmfSection = PicnicClient.Types.app.CmfSection;
export type CmfSectionTitle = PicnicClient.Types.app.CmfSectionTitle;
export type CmfBlock = PicnicClient.Types.app.CmfBlock;
export type CmfItem = PicnicClient.Types.app.CmfItem;
export type CmfCard = PicnicClient.Types.app.CmfCard;
export type CmfLink = PicnicClient.Types.app.CmfLink;
export type CmfMoreTile = PicnicClient.Types.app.CmfMoreTile;
export type CmfLoyaltyTracker = PicnicClient.Types.app.CmfLoyaltyTracker;
export type CmfPersonalPromotions = PicnicClient.Types.app.CmfPersonalPromotions;

/** Response shape for GET /api/home. */
export type HomeApiResponse = CmfPage;
