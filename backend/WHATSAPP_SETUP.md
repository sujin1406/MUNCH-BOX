# Customer-sent WhatsApp orders

Checkout saves each order in the existing MUNCHBOX database, then provides a link that opens WhatsApp with the order details prefilled. The customer must open that link and tap **Send**; MUNCHBOX does not use the WhatsApp Business Platform or send messages automatically.

The recipient number is set in `frontend/page-runtime.js` as digits with the country code. Change `adminWhatsAppNumber` there if the recipient changes.

The password-protected admin page checks for new saved orders every 10 seconds while it is open. Select **Enable notifications** there to allow browser desktop notifications. Notifications require browser permission and the admin page must remain open; the order list also refreshes on that page.
