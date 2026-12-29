// Icon bitmaps bundled with the web app, keyed by Picnic's icon key. The PNGs
// are the Picnic app's own: the laurel leaves are drawables (xhdpi, 2x) from its
// APK, the store icons come from the icon registry of its client components.
// Picnic's image CDN doesn't serve them.
export const ICON_ASSETS: Record<string, string> = {
  familyStoresSupermarket: "/icons/app/familyStoresSupermarket.png",
  familyStoresFreshmarket: "/icons/app/familyStoresFreshmarket.png",
  laurelLeafLeft: "/icons/app/laurelLeafLeft.png",
  laurelLeafRight: "/icons/app/laurelLeafRight.png",
};
