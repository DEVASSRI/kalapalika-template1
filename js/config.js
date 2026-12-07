/* =========================================================
   Site settings. Fill these in when you have them.
   Every value wrapped in {{ }} is a placeholder.
   ========================================================= */
window.DEH_CONFIG = {
  // WhatsApp number with country code, digits only. Example format: 91XXXXXXXXXX
  whatsappNumber: "{{whatsapp_number}}",
  instagramHandle: "{{instagram_handle}}",
  instagramUrl: "https://instagram.com/{{instagram_handle}}",
  email: "{{email}}",

  // When your payment provider is ready (Razorpay, Shopify, Cashfree...),
  // set this to true and complete startCheckout() in js/main.js.
  checkoutEnabled: false,

  // Where the body butter "tell me when it launches" form should send emails.
  // Leave empty until you connect a form service.
  notifyEndpoint: "",
};

/* =========================================================
   Scroll story frames.
   Export your 11 clips as one numbered image sequence, e.g.
   assets/frames/desktop/frame_0001.webp ... frame_0330.webp
   (about 30 frames per clip), plus a 9:16 set for phones.
   Then set enabled: true and update the counts.
   ========================================================= */
window.DEH_STORY_FRAMES = {
  enabled: false,
  desktop: { path: "assets/frames/desktop/frame_", count: 330, digits: 4, ext: "webp" },
  mobile:  { path: "assets/frames/mobile/frame_",  count: 330, digits: 4, ext: "webp" },
};
