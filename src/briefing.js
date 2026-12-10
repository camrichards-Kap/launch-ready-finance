/* =====================================================================
   BENEFITS DATA — maintainable block. Verified 9 Dec 2026.
   pp: per-period amount when it isn't amt ÷ periods · dec: extra in December
   cert: "night" | "companion" (a certificate, never a dollar amount) · when: how and when it arrives
   st: "o" official issuer page · "s" reputable secondary · "v" needs verification
   per: m monthly · q quarterly · s semiannual · a annual · y4 every 4 years (annualized ÷4)
   grp: overlap group across the household (see GROUPS)
   quant:false → shown as an advantage, never a dollar amount
   ===================================================================== */
const BEN_VERIFIED="9 Dec 2026";
const GROUPS={
  ge:{label:"Global Entry / TSA PreCheck",mode:"person",note:"One application fee per person every 4–5 years, whichever card pays it."},
  clear:{label:"CLEAR+ membership",mode:"person",note:"One membership per person; a second card's CLEAR credit only helps if it covers a family member's plan."},
  walmart:{label:"Walmart+",mode:"person",note:"One membership per person."},
  uberone:{label:"Uber One",mode:"person",note:"One membership per person."},
  apple:{label:"Apple TV+ / Music",mode:"person",note:"One subscription each; a second card can't double it."},
  dashpass:{label:"DashPass",mode:"person",note:"One membership per person."},
  equinox:{label:"Equinox",mode:"person",note:"One membership per person."},
  uber:{label:"Uber / Uber Eats",mode:"spend",note:"Several cards' Uber Cash adds up only if your household really spends that much on Uber rides and Eats."},
  resy:{label:"Resy restaurants",mode:"spend",note:"Credits from several cards stack only up to what you'd spend at Resy restaurants."},
  dining:{label:"Dining credits",mode:"spend",note:"Each card's dining credit has its own eligible merchants; count only meals you'd buy anyway."},
  streaming:{label:"Streaming / entertainment",mode:"spend",note:"Only covers subscriptions you keep; two cards can't both pay for one Disney+ plan."},
  lulu:{label:"lululemon",mode:"spend",note:"Only if you'd shop there."},
  hotel:{label:"Prepaid hotel credits",mode:"spend",note:"Each requires a separate prepaid stay through that issuer's travel portal, often with a 2-night minimum."},
  airline:{label:"Airline incidental fees",mode:"spend",note:"Covers bags, seats and similar fees on one airline you select per card; not tickets."},
  travel:{label:"Travel credits",mode:"spend",note:"Broad travel credits are easy to use; count them fully if you travel at all."},
  rideshare:{label:"Lyft / rideshare",mode:"spend",note:"Only rides you'd take."},
  doordash:{label:"DoorDash promos",mode:"spend",note:"Promo credits need qualifying orders; count what you'd order anyway."},
  lounge:{label:"Airport lounge access",mode:"adv",note:"Several cards may open the same lounges; the advantage doesn't multiply."},
  status:{label:"Hotel elite status",mode:"adv",note:"Status from two cards in the same program is the same status."}
};
const B=(id,name,amt,per,o={})=>Object.assign({id,name,amt,per,quant:true,st:"o",enroll:false,grp:null},o);
const A=(id,name,o={})=>Object.assign({id,name,quant:false,st:"o",enroll:false,grp:null},o);
const CARDS=[
 {id:"plat",issuer:"amex",name:"The Platinum Card (American Express)",fee:895,auFee:195,mil:"mla-scra",src:"https://www.americanexpress.com/us/credit-cards/card/platinum/",
  notes:"Fee $895 since Sept 2025 (existing cardholders at renewals from Jan 2026). Saks credit ended 30 Jun 2026; Lufthansa lounge access ended 1 Oct 2026. The hotel credit is now a Lodging Credit that also covers prepaid Airbnb Luxe stays, and from 1 Jan 2027 Fine Hotels + Resorts bookings need 2 nights too. Reported but not yet on the issuer page: an Airbnb Experiences credit of up to $250 a year after a prepaid Airbnb Luxe stay.",
  ben:[B("air","Airline incidental fee credit",200,"a",{enroll:true,grp:"airline",note:"Select one airline each year; covers bags, seats and similar fees, not tickets."}),
   B("hotel","Lodging credit (Fine Hotels + Resorts, The Hotel Collection, Airbnb Luxe)",600,"s",{grp:"hotel",note:"$300 Jan–Jun and $300 Jul–Dec on prepaid Amex Travel bookings. The Hotel Collection and Airbnb Luxe need 2 nights; Fine Hotels + Resorts too from 1 Jan 2027."}),
   B("uber","Uber Cash",200,"m",{pp:15,dec:20,grp:"uber",note:"$15 a month, $35 in December, U.S. only; primary cardholder only. Add the card in the Uber app."}),
   B("uberone","Uber One membership",120,"a",{grp:"uberone"}),
   B("ent","Digital entertainment credit",300,"m",{enroll:true,grp:"streaming",note:"$25 a month at listed services (Disney+, Hulu, ESPN, Peacock, NYT, WSJ, Paramount+, YouTube)."}),
   B("walmart","Walmart+ membership",155,"m",{pp:12.95,grp:"walmart",note:"$12.95 a month plus tax for one membership."}),
   B("clear","CLEAR+ credit",219,"a",{grp:"clear"}),
   B("ge","Global Entry / TSA PreCheck",120,"y4",{grp:"ge"}),
   B("resy","Resy dining credit",400,"q",{enroll:true,grp:"resy",note:"$100 a quarter at U.S. Resy restaurants."}),
   B("lulu","lululemon credit",300,"q",{enroll:true,grp:"lulu",note:"$75 a quarter, U.S. stores and online."}),
   B("oura","Oura Ring credit",200,"a",{enroll:true,note:"Hardware at ouraring.com."}),
   B("equinox","Equinox credit",300,"a",{enroll:true,grp:"equinox",st:"v",note:"An Amex benefits page updated Jul 2026 still lists it; not on the card's product page during review. Enroll at platinum.equinox.com."}),
   A("lounge","Global Lounge Collection",{grp:"lounge",note:"Centurion Lounges, Priority Pass Select (enroll), Escape and Plaza Premium; Delta Sky Club limited to 10 visits a year on same-day Delta flights."}),
   A("status","Hilton Honors Gold and Marriott Bonvoy Gold",{grp:"status",enroll:true}),
   A("prot","Travel protections",{note:"Trip delay up to $500, trip cancellation up to $10,000, cell phone up to $800 per claim; terms apply."})]},
 {id:"schwab",issuer:"amex",name:"Platinum Card for Charles Schwab",fee:895,auFee:195,mil:"mla-scra",src:"https://www.schwab.com/platinum",
  notes:"Same benefits as the consumer Platinum, plus Schwab-specific extras. Requires an eligible Schwab account.",
  benFrom:"plat",extra:[A("cash","Invest with Rewards: points to cash at 1.1¢",{st:"s",note:"Deposits Membership Rewards into a Schwab account at 1.1 cents per point on up to 1 million points a year, 0.8 cents after that. A reliable floor for your points' value."}),
   A("apprec","Schwab Appreciation Bonus",{st:"s",note:"$100 a year with $250,000 or more at Schwab, $200 at $1 million and $1,000 at $10 million. Most people early in a career won't qualify."})]},
 {id:"gold",issuer:"amex",name:"American Express Gold Card",fee:325,auFee:0,mil:"mla-scra",src:"https://www.americanexpress.com/us/credit-cards/card/gold-card/",
  notes:"First five additional cards are free. No lounge access.",
  ben:[B("dining","Dining credit",120,"m",{enroll:true,grp:"dining",note:"$10 a month at Grubhub (including Seamless), Five Guys, The Cheesecake Factory, Buffalo Wild Wings and Wonder."}),
   B("uber","Uber Cash",120,"m",{grp:"uber",note:"$10 a month, U.S. only."}),
   B("resy","Resy dining credit",100,"s",{enroll:true,grp:"resy",note:"$50 Jan–Jun and $50 Jul–Dec."}),
   B("dunkin","Dunkin' credit",84,"m",{enroll:true,grp:"dining",note:"$7 a month at U.S. Dunkin'."}),
   A("thc","The Hotel Collection credit: up to $100 per stay",{grp:"hotel",note:"On-property credit for stays of 2 nights or more booked through Amex Travel."}),
   A("earn","4X points at restaurants and U.S. supermarkets",{note:"Up to $50,000 a year at restaurants and $25,000 at supermarkets; the main reason to hold the card."})]},
 {id:"aspire",issuer:"amex",name:"Hilton Honors American Express Aspire",fee:550,auFee:0,mil:"mla-scra",src:"https://www.americanexpress.com/us/credit-cards/card/hilton-honors-aspire/",
  ben:[B("resort","Hilton resort credit",400,"s",{grp:"hotel",note:"$200 Jan–Jun and $200 Jul–Dec at participating Hilton resorts, booked direct."}),
   B("flight","Flight credit",200,"q",{grp:"travel",note:"$50 a quarter on flights bought direct from any airline or through Amex Travel."}),
   B("clear","CLEAR+ credit",219,"a",{grp:"clear"}),
   A("fnr","Hilton Free Night Reward",{cert:"night",when:"In the first year and after every renewal, with no points cap; usable for a year. Reportedly a second after $30,000 and a third after $60,000 of spending in a calendar year.",note:"Often the card's most valuable benefit: a standard room at almost any Hilton, including resorts that cost $1,000 a night."}),
   A("prop","Waldorf Astoria / Conrad property credit: up to $100 per stay",{grp:"hotel",note:"Stays of 2 nights or more booked through the card's Hilton Honors benefit."}),
   A("status","Hilton Honors Diamond",{grp:"status",note:"Breakfast or food credit, upgrades and lounge access at Hilton brands."}),
   A("car","National Car Rental Emerald Club Executive",{enroll:true})]},
 {id:"surpass",issuer:"amex",name:"Hilton Honors American Express Surpass",fee:150,auFee:0,mil:"mla-scra",src:"https://www.americanexpress.com/us/credit-cards/card/hilton-honors-surpass/",
  notes:"Fee $150. The first-year fee waiver was a limited 2026 offer that has ended.",
  ben:[B("hilton","Hilton credit",200,"q",{grp:"hotel",note:"$50 a quarter on direct Hilton purchases."}),
   A("status","Hilton Honors Gold",{grp:"status"}),A("fn","Hilton Free Night Reward",{cert:"night",when:"Only after $15,000 of spending in a calendar year; there is no anniversary night."})]},
 {id:"brilliant",issuer:"amex",name:"Marriott Bonvoy Brilliant",fee:650,auFee:0,mil:"mla-scra",src:"https://www.americanexpress.com/us/credit-cards/card/marriott-bonvoy-brilliant/",
  ben:[B("dining","Dining credit",300,"m",{grp:"dining",note:"$25 a month at restaurants worldwide."}),B("ge","Global Entry / TSA PreCheck",120,"y4",{grp:"ge"}),
   A("fna","Marriott Free Night Award, up to 85,000 points",{cert:"night",when:"After each card renewal; you can add up to 15,000 of your own points for a pricier hotel."}),A("prop","Ritz-Carlton / St. Regis property credit: up to $100 per stay",{grp:"hotel",st:"s",note:"Stays of 2 nights or more booked with the card."}),A("status","Marriott Bonvoy Platinum Elite",{grp:"status"}),A("lounge","Priority Pass Select",{grp:"lounge",enroll:true})]},
 {id:"deltares",issuer:"amex",name:"Delta SkyMiles Reserve",fee:650,auFee:175,mil:"mla-scra",src:"https://www.delta.com/us/en/skymiles/airline-credit-cards/american-express-personal-cards",
  ben:[B("stays","Delta Stays credit",200,"a",{grp:"hotel",note:"Prepaid hotels and rentals through Delta Stays."}),B("resy","Resy credit",240,"m",{enroll:true,grp:"resy",note:"$20 a month."}),
   B("ride","Rideshare credit",120,"m",{enroll:true,grp:"rideshare"}),B("ge","Global Entry / TSA PreCheck",120,"y4",{grp:"ge"}),
   A("comp","Delta Companion Certificate (First, Comfort or Main)",{cert:"companion",when:"After each card renewal. A companion flies round trip with you within the U.S., Caribbean or Central America; you pay $22–$250 in taxes and fees. Not Basic Economy."}),
   A("lounge","Delta Sky Club: 15 visits a year, Centurion with a Delta ticket",{grp:"lounge",note:"Visits also apply to each additional-card member. Unlimited Sky Club visits after $75,000 of spending in a calendar year, plus four one-time guest passes a year."})]},
 {id:"deltaplat",issuer:"amex",name:"Delta SkyMiles Platinum",fee:350,auFee:0,mil:"mla-scra",src:"https://www.delta.com/us/en/skymiles/airline-credit-cards/american-express-personal-cards",
  ben:[B("stays","Delta Stays credit",150,"a",{grp:"hotel",note:"Prepaid hotels and rentals through Delta Stays."}),B("resy","Resy credit",120,"m",{enroll:true,grp:"resy",note:"$10 a month."}),
   B("ride","Rideshare credit",120,"m",{enroll:true,grp:"rideshare",note:"$10 a month."}),
   A("comp","Delta Companion Certificate (Main Cabin)",{cert:"companion",when:"After each card renewal. A companion flies round trip in Delta Main with you within the U.S., Caribbean or Central America; you pay $22–$250 in taxes and fees."})]},
 {id:"bcp",issuer:"amex",name:"Blue Cash Preferred",fee:95,auFee:0,mil:"mla-scra",src:"https://www.americanexpress.com/us/credit-cards/card/blue-cash-preferred/",
  notes:"$0 the first year, then $95.",ben:[B("disney","Disney Streaming Credit",120,"m",{grp:"streaming",note:"$10 a month on an eligible Disney+, Hulu or ESPN subscription."}),A("earn","6% at U.S. supermarkets (up to $6,000 a year) and select streaming")]},
 {id:"csr",issuer:"chase",name:"Chase Sapphire Reserve",fee:795,auFee:195,mil:"mla-scra",src:"https://creditcards.chase.com/rewards-credit-cards/sapphire/reserve",
  notes:"Refreshed June 2025. Fixed 1.5¢ portal redemptions replaced by Points Boost (base 1¢, up to 2¢ on select bookings); points earned before Oct 2025 by earlier cardholders keep 1.5¢ until Oct 2027.",
  ben:[B("travel","Annual travel credit",300,"a",{grp:"travel",note:"Automatic on airfare, hotels, car rental and similar; resets each card anniversary."}),
   B("edit","The Edit hotel credit",500,"a",{grp:"hotel",note:"Up to $250 per prepaid 2-night booking through Chase Travel, $500 per calendar year."}),
   B("dining","Exclusive Tables dining credit",300,"s",{enroll:true,grp:"dining",note:"$150 per half-year at select OpenTable restaurants; verify eligibility in OpenTable first."}),
   B("stubhub","StubHub / viagogo credit",300,"s",{enroll:true,note:"$150 per half-year; through 2027."}),
   B("apple","Apple TV+ and Apple Music",324,"a",{enroll:true,grp:"apple",note:"Complimentary subscriptions; activate by June 2027."}),
   B("dashpass","DashPass membership",120,"a",{enroll:true,grp:"dashpass"}),B("doordash","DoorDash promos",420,"m",{enroll:true,grp:"doordash",note:"$15 restaurant and two $10 non-restaurant promos a month; needs DashPass."}),
   B("lyft","Lyft credit",120,"m",{grp:"rideshare",note:"$10 a month through Sept 2027."}),B("peloton","Peloton credit",120,"m",{enroll:true,note:"$10 a month through 2027."}),
   B("ge","Global Entry / TSA PreCheck / NEXUS",120,"y4",{grp:"ge"}),
   A("lounge","Sapphire Lounges and Priority Pass",{grp:"lounge",note:"Up to two guests; authorized users get their own access."}),A("status","IHG One Rewards Platinum Elite",{grp:"status",enroll:true}),
   A("prot","Primary rental car coverage and trip protections")]},
 {id:"csp",issuer:"chase",name:"Chase Sapphire Preferred",fee:95,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/rewards-credit-cards/sapphire/preferred",
  notes:"Refreshed June 2026: hotel credit raised to $100; the 10% anniversary bonus ended; Hyatt transfers are now 4:3 from this card. One-time offer: a free year of Apple TV (about $180) if activated by 31 Dec 2026.",
  ben:[B("hotel","Hotel credit",100,"a",{grp:"hotel",note:"Prepaid Chase Travel hotel bookings, each card anniversary year."}),B("doordash","DoorDash promo",120,"m",{grp:"doordash",note:"$10 a month non-restaurant promo; needs DashPass (included)."}),
   B("ge","Global Entry / TSA PreCheck / NEXUS",120,"y4",{grp:"ge"}),
   A("earn","3X dining, streaming, online grocery and gas; 5X Chase Travel")]},
 {id:"cfu",issuer:"chase",name:"Chase Freedom Unlimited",fee:0,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/cash-back-credit-cards/freedom/unlimited",
  ben:[B("doordash","DoorDash promo",40,"q",{grp:"doordash",note:"$10 a quarter non-restaurant promo."}),A("earn","1.5% everywhere, 3% dining and drugstores")]},
 {id:"cff",issuer:"chase",name:"Chase Freedom Flex",fee:0,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/cash-back-credit-cards/freedom/flex",
  ben:[B("doordash","DoorDash promo",40,"q",{grp:"doordash"}),A("earn","5% on rotating quarterly categories (activate each quarter)")]},
 {id:"hyatt",issuer:"chase",name:"World of Hyatt Credit Card",fee:95,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/travel-credit-cards/world-of-hyatt-credit-card",
  ben:[A("fn","Hyatt free night, Category 1–4",{cert:"night",when:"After each cardmember anniversary (can take up to 10 weeks); a second after $15,000 of spending in a calendar year."}),A("status","World of Hyatt Discoverist",{grp:"status",st:"s"})]},
 {id:"boundless",issuer:"chase",name:"Marriott Bonvoy Boundless",fee:95,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/travel-credit-cards/marriott-bonvoy/boundless",
  ben:[A("fna","Marriott Free Night Award, up to 35,000 points",{cert:"night",when:"After each account anniversary (up to 8 weeks); expires 12 months after it posts."}),A("status","Marriott Bonvoy Silver Elite",{grp:"status",st:"s"})]},
 {id:"ihg",issuer:"chase",name:"IHG One Rewards Premier",fee:150,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/travel-credit-cards/ihg-rewards-club/premier",
  ben:[A("fn","IHG anniversary free night, up to 50,000 points",{cert:"night",when:"On each account anniversary; use it within 12 months. You can add your own points for a pricier hotel."}),A("status","IHG One Rewards Platinum Elite",{grp:"status",st:"s"})]},
 {id:"ritz",issuer:"chase",name:"The Ritz-Carlton Credit Card",fee:450,auFee:0,mil:"mla-scra",src:"https://marriott.chase.com/ritz-carlton/benefits",
  notes:"Closed to new applicants since 2018. Review sites report you get it by asking Chase to switch a Marriott Bonvoy Bold, Boundless or Bountiful you've held at least 12 months; Chase doesn't publish the rule. The $450 fee and no-fee authorized users are also from review sites. Since 15 Jan 2026 lounge visits include 2 free guests, then $27 each. The military fee waiver depends on when the original account was opened; confirm with Chase.",
  ben:[B("air","Airline incidentals credit",300,"a",{grp:"airline",note:"Per calendar year on lounge passes, seat upgrades, bags and in-flight purchases, not tickets. Not automatic: call Chase within 4 billing cycles of the purchase."}),
   B("ge","Global Entry",120,"y4",{grp:"ge"}),
   A("fna","Marriott Free Night Award, up to 85,000 points",{cert:"night",when:"Up to 8 weeks after each account anniversary; you can add up to 25,000 of your own points for a pricier hotel."}),
   A("club","Three Club Level upgrade certificates a year",{note:"On paid Ritz-Carlton stays of up to 7 nights; book by phone."}),
   A("prop","Ritz-Carlton / St. Regis property credit: up to $100 per stay",{grp:"hotel",note:"Paid stays of 2 nights or more; covers dining, spa and recreation."}),
   A("lounge","Priority Pass Select and Chase Sapphire Lounges",{grp:"lounge",note:"Two free guests per visit. Authorized users get their own access."}),
   A("status","Marriott Bonvoy Gold Elite",{grp:"status",note:"Platinum after $75,000 of spending in a calendar year."})]},
 {id:"ba",issuer:"chase",name:"British Airways Visa Signature",fee:95,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/travel-credit-cards/british-airways",
  ben:[A("tt","Travel Together Ticket",{cert:"companion",when:"After $30,000 of spending in a calendar year, one a year. A companion joins your British Airways, Iberia or Aer Lingus award flight in any cabin; you pay full taxes and carrier fees. Use within 2 years."})]},
 {id:"united",issuer:"chase",name:"United Explorer Card",fee:150,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/travel-credit-cards/united/united-explorer",
  notes:"Fee $150 from 2026. $100 United TravelBank cash after $10,000 of spending in a calendar year.",
  ben:[B("hotels","United Hotels credit",100,"a",{grp:"hotel"}),B("ride","Rideshare credit",60,"a",{grp:"rideshare"}),B("avis","Avis / Budget credit",50,"a",{note:"Paid as United TravelBank cash."}),B("instacart","Instacart credit",120,"m",{note:"Through 2027."}),
   B("jsx","JSX credit",100,"a",{grp:"travel",note:"Each card anniversary year."}),B("ge","Global Entry / TSA PreCheck / NEXUS",120,"y4",{grp:"ge"}),
   A("club","Two United Club one-time passes a year",{grp:"lounge"})]},

 {id:"unitedclub",issuer:"chase",name:"United Club Card",fee:695,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/travel-credit-cards/united/club-infinite",
  notes:"Chase describes the partner credits as over $875 a year. Earns 5X on United purchases and 2X on other travel and dining.",
  ben:[B("hotels","Renowned Hotels and Resorts credit",200,"a",{grp:"hotel",note:"Prepaid stays bought directly through Renowned Hotels and Resorts for United Cardmembers."}),B("ride","Rideshare credit",150,"a",{grp:"rideshare",enroll:true,note:"Each calendar year."}),
   B("avis","Avis / Budget credit",100,"a",{note:"Paid as United travel credits when you book through mileageplustravel.united.com."}),B("instacart","Instacart credit",240,"a",{note:"Each calendar year, on purchases made directly through Instacart."}),B("jsx","JSX credit",200,"a",{grp:"travel",note:"Flights bought directly through JSX."}),
   A("club","United Club membership for you and a guest",{grp:"lounge",note:"Chase values it at $750 or more a year. All Access membership after Premier Gold status or $50,000 of spending in a year."}),
   A("bags","Free first and second checked bags",{note:"For the primary cardmember and one companion on the same reservation; up to $440 saved per round trip."}),
   A("pa","Premier Access: priority check-in, security, boarding and bags",{note:"Where available."}),
   A("award","10,000-mile award flight discount",{note:"After $20,000 of purchases, up to twice a calendar year."}),
   A("pqp","1,500 PQP toward Premier status each year")]},
 {id:"unitedquest",issuer:"chase",name:"United Quest Card",fee:350,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/travel-credit-cards/united/united-quest",
  notes:"Chase describes the partner credits as over $850 a year. Earns 4X on United purchases and 2X on other travel, dining and select streaming.",
  ben:[B("utc","United travel credit",200,"a",{grp:"travel",note:"After account opening and on each anniversary; use it on a future United or United Express flight."}),B("hotels","Renowned Hotels and Resorts credit",150,"a",{grp:"hotel",note:"Prepaid stays bought directly through Renowned Hotels and Resorts for United Cardmembers."}),
   B("ride","Rideshare credit",100,"a",{grp:"rideshare",enroll:true,note:"Each calendar year."}),B("avis","Avis / Budget credit",80,"a",{note:"Paid as United travel credits when you book through mileageplustravel.united.com."}),
   B("instacart","Instacart credit",180,"a",{note:"Each calendar year, on purchases made directly through Instacart."}),B("jsx","JSX credit",150,"a",{grp:"travel",note:"Flights bought directly through JSX."}),
   A("award","10,000-mile award flight discount every anniversary",{note:"From your first anniversary; a second one after $20,000 of spending in a calendar year."}),
   A("bags","Free first and second checked bags",{note:"For the primary cardmember and one companion on the same reservation; up to $440 saved per round trip."}),
   A("board","Group 2 priority boarding",{note:"For the primary cardmember and companions on the same reservation."}),
   A("pqp","1,000 PQP toward Premier status each year")]},
 {id:"swpriority",issuer:"chase",name:"Southwest Rapid Rewards Priority",fee:229,auFee:0,mil:"mla-scra",src:"https://creditcards.chase.com/travel-credit-cards/southwest/priority",
  notes:"Southwest's top personal card. Earns 4X on Southwest purchases and 2X at gas stations and restaurants. The Companion Pass is earned through Southwest, not given by the card.",
  ben:[A("anniv","7,500 anniversary points each year"),
   A("bag","First checked bag free",{note:"For you and up to 8 passengers on the same reservation; up to $90 saved per round trip."}),
   A("seat","Preferred seat at booking and Extra Legroom upgrades",{note:"A Preferred seat at booking when available; unlimited Extra Legroom upgrades within 48 hours of departure when available."}),
   A("board","Group 5 boarding",{note:"For you and up to 8 passengers on the same reservation."}),
   A("alist","2,500 tier points toward A-List for every $5,000 spent")]},
 {id:"vx",issuer:"capone",name:"Capital One Venture X",fee:395,auFee:0,mil:"scra",src:"https://www.capitalone.com/credit-cards/venture-x/",
  notes:"Capital One applies the SCRA to pre-service accounts but does not waive annual fees under the MLA. Since Feb 2026 authorized users pay $125 a year for lounge access. Guests at Capital One Lounges are free only after $75,000 of spending in a year; Priority Pass guests cost $35 each regardless.",
  ben:[B("travel","Capital One Travel credit",300,"a",{grp:"travel",note:"Only for bookings through Capital One Travel."}),B("anniv","10,000 anniversary miles",100,"a",{note:"Redeemable at 1¢ each toward travel purchases."}),B("ge","Global Entry / TSA PreCheck",120,"y4",{grp:"ge"}),
   A("lounge","Capital One Lounges and Priority Pass",{grp:"lounge",enroll:true}),
   A("pc","Premier Collection: up to $100 experience credit per stay",{grp:"hotel",note:"Hotels and vacation rentals booked through Capital One Travel; $50 at the Lifestyle Collection."})]},
 {id:"strata",issuer:"citi",name:"Citi Strata Premier",fee:95,auFee:0,mil:"mla-scra",src:"https://www.citi.com/credit-cards/citi-strata-premier-credit-card",
  notes:"Citi's MLA fee waiver is reported by third parties (request by email with an MLA certificate); no official policy page was found.",
  ben:[B("hotel","Hotel savings",100,"a",{grp:"hotel",note:"$100 off one $500+ stay per calendar year booked through Citi Travel."}),A("earn","3X on air, hotels, restaurants, supermarkets, gas and EV charging")]},
 {id:"ascent",issuer:"bofa",name:"Atmos Rewards Ascent Visa Signature (formerly Alaska Airlines Visa)",fee:95,auFee:0,mil:"unk",src:"https://www.bankofamerica.com/credit-cards/products/alaska-airlines-credit-card/",
  ben:[A("cf","$99 Companion Fare",{cert:"companion",when:"Each account anniversary after $6,000 of spending in the prior year. A companion flies on your Alaska or Hawaiian itinerary for $99 plus taxes from $23."})]},
 {id:"summit",issuer:"bofa",name:"Atmos Rewards Summit Visa Infinite",fee:395,auFee:0,mil:"unk",src:"https://www.bankofamerica.com/credit-cards/products/alaska-airlines-infinite-credit-card/",
  ben:[A("gca","25,000-point Global Companion Award",{cert:"companion",when:"Every account anniversary; a 100,000-point award after $60,000 of spending in a year. Covers a companion's award ticket on Alaska, Hawaiian or oneworld partners up to that many points; unused value is lost.",st:"s"})]}
];
const SHORT={ritz:"Ritz-Carlton",deltaplat:"Delta Platinum",boundless:"Marriott Boundless",ihg:"IHG Premier",ba:"British Airways",ascent:"Atmos Ascent",summit:"Atmos Summit",plat:"Platinum",schwab:"Schwab Platinum",gold:"Gold",aspire:"Hilton Aspire",surpass:"Hilton Surpass",brilliant:"Marriott Brilliant",deltares:"Delta Reserve",bcp:"Blue Cash Preferred",csr:"Sapphire Reserve",csp:"Sapphire Preferred",cfu:"Freedom Unlimited",cff:"Freedom Flex",hyatt:"World of Hyatt",united:"United Explorer",unitedclub:"United Club",unitedquest:"United Quest",swpriority:"Southwest Priority",vx:"Venture X",strata:"Strata Premier"};
const shortName=h=>SHORT[h.card]||h.name;
CARDS.forEach(c=>{if(c.benFrom){const b=CARDS.find(x=>x.id===c.benFrom);c.ben=b.ben.map(x=>Object.assign({},x)).concat(c.extra||[])}});
const MIL_TXT={"mla-scra":"Amex and Chase waive consumer-card fees for MLA-covered borrowers; check your statement.",
  "scra":"This issuer applies the SCRA only; no MLA fee waiver.",
  "unk":"Fee waiver policy not confirmed; ask the issuer. The SCRA rate cap applies to accounts opened before active duty."};
const PER_LABEL={m:"monthly",q:"quarterly",s:"twice a year",a:"annual",y4:"every 4 years"};
const annual=b=>b.per==="y4"?b.amt/4:b.amt;
const PER_N_={m:12,q:4,s:2};
const perAmt=b=>b.pp!=null?b.pp:PER_N_[b.per]?b.amt/PER_N_[b.per]:b.amt;
const money=x=>x%1?"$"+x.toFixed(2):fmt(x);
const PER_SHORT={m:"/mo",q:"/qtr",s:" each half-year",a:"/yr",y4:" every 4 yrs"};
const perStr=b=>money(perAmt(b))+PER_SHORT[b.per]+(b.dec?` (${money(perAmt(b)+b.dec)} in Dec)`:"");
const CERT_LABEL={night:"Free night",companion:"Companion ticket"};
const STL={o:"",s:'<span class="status warn">Secondary</span>',v:'<span class="status bad">Verify</span>'};

/* ===== category details (generated from CARDS) ===== */
const CAT_OF=b=>b.cert?"certs":b.quant?(["hotel","travel","airline"].includes(b.grp)?"travel":"credits"):(["lounge","status"].includes(b.grp)||/night|protection|companion|lounge|club/i.test(b.name))?"travel":(/points|invest|1\.1¢|%|X/.test(b.name)?"points":"travel");
const CAT_INTRO={
  credits:"Every credit below is per card account, resets on the stated period and doesn't roll over. Most require enrollment first.",
  certs:"A certificate arrives once a year (some only after a spending target) and expires, usually 12 months later. Each card account earns its own, so two Aspires mean two free nights. Book early: award rooms and companion seats are limited. Southwest's Companion Pass isn't on this list: it's earned through flying and points, and the rules change in 2027.",
  travel:"Lounge access, status and free nights don't multiply across cards that open the same doors. Hotel and airline credits need a qualifying prepaid booking or fee.",
  points:"Transferable points (Amex Membership Rewards, Chase Ultimate Rewards) move to airline and hotel partners, usually 1:1 in 1,000-point blocks; Hilton is 1:2 from Amex, Hyatt 4:3 from the Sapphire Preferred. Transfers can't be reversed, so find the award first. Portal redemptions are about 1¢ a point; the Schwab Platinum cashes out at 1.1¢.",
  military:"The SCRA caps interest (which the law says includes fees) at 6% on accounts opened before active duty, on request with orders. The MLA caps consumer credit opened during service at 36% MAPR; because reasonable annual fees don't have to count, fee waivers are issuer policy, not a legal right. Amex and Chase waive consumer-card fees for MLA-covered borrowers (members on orders over 30 days and their spouses and dependents, at the time the account is opened); Capital One applies the SCRA only. Authorized users aren't borrowers under the MLA; issuer AU-fee waivers are policy. Waivers end when active duty ends (Amex gives at least 45 days' notice; Chase and Capital One extend SCRA relief about a year). Business cards are generally excluded."};
const CAT_LINKS={
  points:[["Amex transfer partners","https://global.americanexpress.com/rewards/transfer-partners"],["Chase transfer partners","https://www.chase.com/personal/credit-cards/ultimate-rewards/travel-partners"]],
  military:[["Amex SCRA/MLA policy","https://www.americanexpress.com/us/help-support/service-members-civil-relief/"],["Chase SCRA","https://www.chase.com/digital/military/scra"],["Capital One SCRA","https://www.capitalone.com/military/military-scra/"],["32 CFR Part 232 (MLA)","https://www.ecfr.gov/current/title-32/subtitle-A/chapter-I/subchapter-M/part-232"],["50 U.S.C. §3937 (SCRA)","https://www.law.cornell.edu/uscode/text/50/3937"],["CFPB on the MLA","https://www.consumerfinance.gov/consumer-tools/educator-tools/servicemembers/military-lending-act-mla/"],["DoD MLA lookup","https://mla.dmdc.osd.mil/mla/"]]};
function renderCardGuide(){
  $("#bver").textContent=BEN_VERIFIED;
  $$(".bcat-d").forEach(box=>{const cat=box.dataset.cat;let h=`<p class="small">${CAT_INTRO[cat]}</p>`;
    if(cat!=="military"){h+=CARDS.filter(c=>c.ben.some(b=>CAT_OF(b)===cat)).map(c=>`<div class="bcat-card"><b>${esc(c.name)}</b> <span class="hint">fee ${fmt(c.fee)}${c.mil==="unk"?" · waiver not confirmed":""}${c.st==="s"?" · "+STL.s:""} · <a href="${c.src}" target="_blank" rel="noopener">issuer page</a></span><ul>${c.ben.filter(b=>CAT_OF(b)===cat).map(b=>`<li>${esc(b.name)}${b.quant?`: <b>${fmt(b.amt)}</b> a year${PER_N_[b.per]?`, paid ${perStr(b)}`:b.per==="y4"?" every 4 years":""}`:""}${b.when?` <span class="hint">${esc(b.when)}</span>`:""}${b.enroll?" · enroll":""}${b.st!=="o"?" "+STL[b.st]:""}${b.note?` <span class="hint">${esc(b.note)}</span>`:""}</li>`).join("")}</ul>${c.notes?`<p class="hint">${esc(c.notes)}</p>`:""}</div>`).join("")}
    if(CAT_LINKS[cat])h+=`<p class="small">Sources: ${CAT_LINKS[cat].map(([l,u])=>`<a href="${u}" target="_blank" rel="noopener">${l}</a>`).join(" · ")}</p>`;
    if(cat==="credits")h+=`<p class="hint">Military fee treatment by issuer is in the Military advantages details.</p>`;
    box.innerHTML=h});
}

/* ===== calculator state (in memory) ===== */
let cardSeq=0;
const KEY_GROUPS=[["uber","Uber / Uber Eats",["uber"]],["lulu","lululemon",["lulu"]],["resy","Resy restaurants",["resy"]],["travel","Travel credits (airline fees, hotel, travel)",["airline","hotel","travel"]],["dining","Other dining credits",["dining"]],["streaming","Streaming / entertainment (not in the totals below)",["streaming"]]];
const PERSON_ONCE=new Set(Object.keys(GROUPS).filter(g=>GROUPS[g].mode==="person"));
function addCard(id){const def=CARDS.find(c=>c.id===id);if(!def)return;plan.cards.push({uid:++cardSeq,card:def.id,name:def.name,owner:"me"});touched.briefing=true;pressPreset(null);renderCards();recalcCards()}
function bxMark(){const have=new Set(plan.cards.map(h=>h.card));$$("#bx .bx-card").forEach(t=>{const on=have.has(t.dataset.bx);t.classList.toggle("on",on);const s=t.querySelector(".bx-sr");if(s)s.textContent=on?", in your cards":""})}
function cardDef(h){return CARDS.find(c=>c.id===h.card)}
function renderCards(){
  bxMark();
  const box=$("#cardsList");box.innerHTML="";if(!plan.cards.length)delete box.dataset.all;const more=$("#cardsMore");const all=!!box.dataset.all;box.classList.toggle("clip",plan.cards.length>4&&!all);show(more,plan.cards.length>4);more.textContent=all?"Show fewer":`Show all ${plan.cards.length} cards`;more.setAttribute("aria-expanded",String(all));show($("#cards-empty"),!plan.cards.length);show($("#calcOut"),!!plan.cards.length);
  plan.cards.forEach((h,i)=>{const el=document.createElement("span");el.className="chip";
    el.innerHTML=`<span title="${esc(h.name)}">${esc(shortName(h))}</span><select data-cc="${i}.owner" aria-label="Who holds ${esc(h.name)}"><option value="me">Me</option><option value="spouse">Spouse</option><option value="other">Other</option></select><button type="button" data-ccrm="${i}" aria-label="Remove ${esc(h.name)}">×</button>`;
    el.querySelector("select").value=h.owner;box.appendChild(el)});
}
function onCardField(e){const el=e.target;if(!el.dataset||!el.dataset.cc)return;const [i,f]=el.dataset.cc.split(".");const h=plan.cards[+i];if(!h)return;h[f]=el.value;touched.briefing=true;recalcCards()}
function recalcCards(){
  if(!plan.cards.length){LAST.cards=null;return}
  const byGroup={},other=[],seen={},certs=[];let year=0,fees=0,feesStd=0;const enroll=new Set();
  plan.cards.forEach(h=>{const d=cardDef(h);feesStd+=d.fee;fees+=(d.mil==="mla-scra"&&!plan.q.noWaiver)?0:d.fee;
    d.ben.forEach(b=>{if(b.cert)certs.push({card:shortName(h),owner:h.owner,kind:b.cert,name:b.name,when:b.when||"",note:b.note||""});if(!b.quant)return;if(b.grp&&PERSON_ONCE.has(b.grp)){const k=b.grp+":"+h.owner;if(seen[k])return;seen[k]=true}
      const a=annual(b);year+=a;if(b.enroll)enroll.add(b.name);
      const kg=KEY_GROUPS.find(([,,gs])=>gs.includes(b.grp));
      if(kg){byGroup[kg[0]]=byGroup[kg[0]]||{label:kg[1],n:0,year:0,by:{}};const o=byGroup[kg[0]];o.n++;o.year+=a;const u=o.by[h.uid]=o.by[h.uid]||{name:shortName(h),amt:0,parts:[]};u.amt+=a;u.parts.push(perStr(b))}
      else other.push(`${esc(b.name)} (${esc(shortName(h))}): ${fmt(b.amt)} ${PER_LABEL[b.per]}${b.enroll?", enroll":""}`)})});
  const key=KEY_GROUPS.map(([k])=>byGroup[k]).filter(Boolean);key.forEach(o=>{o.cards=Object.values(o.by).map(u=>`${u.name} ${u.parts.join(" + ")}`)});const everyday=["uber","lulu","resy","dining","travel"].reduce((t,k)=>t+(byGroup[k]?byGroup[k].year:0),0);
  const foodKeys=["uber","resy","dining","lulu"];const food=foodKeys.reduce((t,k)=>t+(byGroup[k]?byGroup[k].year:0),0);
  $("#bc-food").textContent=fmt(food/12);$("#bc-foodsub").textContent=food?`${fmt(food)} a year ÷ 12. Some credits pay monthly, others quarterly or twice a year; the table shows each one.`:"No Uber, Resy, dining or lululemon credits on these cards.";
  const waived=feesStd>0&&fees<feesStd;
  $("#bc-month").textContent=fmt(everyday/12);$("#bc-year").textContent=fmt(year);$("#bc-yearsub").textContent=fmt(everyday);
  $("#bc-fees").textContent=fmt(fees);$("#bc-feesub").textContent=waived?`${fmt(feesStd)} standard; assumed waived for active duty`:fees?"as charged":"no annual fees";
  $("#bc-table").innerHTML=`<thead><tr><th>Credit and how each card pays it</th><th>Year</th><th><abbr title="Average per month: the year ÷ 12">Avg/mo</abbr></th></tr></thead><tbody>${key.map(o=>`<tr><th scope="row">${esc(o.label)}<span class="bc-by">${Object.entries(o.cards.reduce((m,x)=>{m[x]=(m[x]||0)+1;return m},{})).map(([x,c])=>esc(x)+(c>1?` ×${c}`:"")).join(" · ")}</span></th><td class="n">${fmt(o.year)}</td><td class="n">${fmt(o.year/12)}</td></tr>`).join("")}</tbody><tfoot><tr><th scope="row">Food and shopping money<span class="bc-by">Uber, Resy, dining, lululemon</span></th><td class="n">${fmt(food)}</td><td class="n">${fmt(food/12)}</td></tr><tr><th scope="row">Food, shopping and travel<span class="bc-by">Adds airline, hotel and travel credits</span></th><td class="n">${fmt(everyday)}</td><td class="n">${fmt(everyday/12)}</td></tr></tfoot>`;
  $("#bc-other").innerHTML=other.length?`<ul>${other.map(x=>`<li>${x}</li>`).join("")}</ul><p class="hint">Items that can only be used once per person (Global Entry, CLEAR, memberships) are counted once.</p>`:`<p class="hint">Nothing else to list.</p>`;
  const f=[];
  const multi=key.filter(o=>o.n>1);if(multi.length)f.push(["warn",`Several cards carry the same kind of credit (${multi.map(o=>`${o.label.split(" (")[0]}: ${o.n} credits on ${Object.keys(o.by).length} cards`).join("; ")}). They stack only up to what your household would really spend there.`]);
  if(enroll.size)f.push(["info",`<b>Enroll first:</b> ${[...enroll].slice(0,8).map(esc).join("; ")}${enroll.size>8?` and ${enroll.size-8} more`:""}. Credits don't apply until you do.`]);
  if(fees>0)f.push(["warn",`You'd pay ${fmt(fees)} in fees. Compare that with the credits you'd actually use before keeping each card.`]);
  const dup=plan.cards.reduce((m,h)=>{m[h.card+h.owner]=(m[h.card+h.owner]||0)+1;return m},{});if(Object.values(dup).some(v=>v>1))f.push(["info","The same card appears twice for the same person. Keep it only if they hold two separate accounts."]);
  const ck={night:certs.filter(c=>c.kind==="night").length,companion:certs.filter(c=>c.kind==="companion").length};
  $("#bc-certs").innerHTML=certs.length?`<h3>Free nights and companion tickets <span class="bc-cn">${[ck.night?`<span>${ck.night} free night${ck.night>1?"s":""}</span>`:"",ck.companion?`<span>${ck.companion} companion ticket${ck.companion>1?"s":""}</span>`:""].filter(Boolean).join('<i class="sep"> · </i>').replace(/<\/span>$/," a year</span>")}</span></h3><ul>${certs.map(c=>`<li><span class="bc-ck ${c.kind}">${CERT_LABEL[c.kind]}</span><div><b>${esc(c.card)}${plan.cards.some(x=>x.owner!=="me")?` <span class="hint">(${OWNER_LABEL[c.owner]})</span>`:""}: ${esc(c.name)}</b>${c.when?`<span>${esc(c.when)}</span>`:""}</div></li>`).join("")}</ul><p class="hint">Not added to the dollar totals: what a night or a ticket is worth depends on where and when you book it. Each certificate expires, usually 12 months after it posts.</p>`:`<h3>Free nights and companion tickets</h3><p class="hint">None on these cards. Hotel cards such as Hilton Aspire, Marriott Bonvoy and World of Hyatt add a free night each year; the Delta SkyMiles Reserve and Delta SkyMiles Platinum add a companion ticket.</p>`;
  flags("#bc-flags",f);
  LAST.cards={certs,ck,food,names:plan.cards.map(h=>h.name),key:key.map(o=>({label:o.label,n:o.n,year:o.year})),month:everyday/12,everyday,year,fees,feesStd,waived,enroll:[...enroll]};
}
function pressPreset(id){["cardCore","cardMax"].forEach(b=>{const e=$("#"+b);if(e)e.setAttribute("aria-pressed",String(b===id))})}
function loadPreset(list,id){plan.cards=[];cardSeq=0;list.forEach(([c,o])=>{addCard(c);plan.cards[plan.cards.length-1].owner=o});renderCards();recalcCards();pressPreset(id)}
function keepFlags(){return $$("#bc-flags .flag").map(e=>[e.classList[1],e.firstChild.innerHTML])}
const CORE=[["plat","me"],["gold","me"],["cfu","me"]];
const MAX=[["plat","me"],["schwab","me"],["gold","me"],["csr","me"],["aspire","me"],["deltares","me"],["plat","spouse"],["schwab","spouse"],["gold","spouse"],["csr","spouse"],["brilliant","spouse"],["united","spouse"],["bcp","spouse"]];
function coreThree(){loadPreset(CORE,"cardCore");const c=LAST.cards;
  flags("#bc-flags",[["good",`<b>Core three: ${fmt(c.year)} a year in credits for ${fmt(c.fees)} in fees.</b> One service member with a Platinum, a Gold and a no-fee Freedom Unlimited. The Platinum and Gold cover Uber, Resy, dining, streaming and travel; the Freedom Unlimited earns 1.5% everywhere else, has no fee to lose when you leave active duty, and keeps your oldest account open. Fees assume the Amex active-duty waiver.`],...keepFlags()]);
  $("#bc-food").closest(".readout").scrollIntoView({behavior:"smooth",block:"center"})}
function maxHousehold(){loadPreset(MAX,"cardMax");
  flags("#bc-flags",[["info",`<b>Max-credit household:</b> a service member and spouse with 13 cards between them, each holding a Platinum, Schwab Platinum, Gold and Sapphire Reserve, plus Hilton Aspire and Delta Reserve for one and Marriott Brilliant, United Explorer and Blue Cash Preferred for the other. This is what full credit-maxing looks like, not a recommendation: issuers limit how many new cards you can open, and every card is one more set of credits to track each month.`],...keepFlags()])}

/* ===== value a redemption ===== */
function calcValue(){
  if(!$("#v-cpp"))return null;
  const cash=n(plan.v.cash),pts=n(plan.v.pts),fees=n(plan.v.fees),base=n(plan.v.base);
  if(!cash||!pts){$("#v-cpp").textContent="—";$("#v-sub").textContent="Enter a cash price and the points required.";flags("#v-flags",[]);return null}
  const cpp=(cash-fees)/pts*100;$("#v-cpp").textContent=cpp.toFixed(2)+"¢";
  $("#v-sub").textContent=`(${fmt(cash)} − ${fmt(fees)}) ÷ ${pts.toLocaleString()} points`;
  const f=[];if(base)f.push([cpp>=base*1.25?"good":cpp>=base?"info":"warn",cpp>=base*1.25?`Strong: well above your ${base}¢ fallback. The award saves ${fmt(cash-fees-pts*base/100)} compared with paying cash and using points elsewhere.`:cpp>=base?`Fair: about the same as your ${base}¢ fallback. Either choice is reasonable; keep the points if you have a better use coming.`:`Weak: below your ${base}¢ fallback. Pay cash (or redeem at the fallback rate) and save the points.`]);
  f.push(["info","Confirm award availability before transferring points; transfers can't be undone."]);
  flags("#v-flags",f);LAST.value={cash,pts,fees,base,cpp};return LAST.value;
}

/* ===== easter egg: zoom + terminal ===== */
const egg=(()=>{
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");let timer=[],running=false;
  const lines=["> link established","> decrypting …","> clearance check … UNNECESSARY","","Secrets, secrets are no fun.","Secrets are for everyone.","","> opening briefing: OPERATION FREE MONEY"];
  function clearTimers(){timer.forEach(clearTimeout);timer=[]}
  function start(){if(running)return;running=true;const z=$("#zoom");z.hidden=false;$("#term").hidden=true;$("#term-enter").hidden=true;$("#term-out").textContent="";$("#term-status").textContent="HANDSHAKE";
    $("#zoomSatBody").innerHTML=$("#satBody").innerHTML;document.body.classList.add("zooming");orbit.setActive(false);
    const quick=reduce.matches;z.classList.toggle("instant",quick);
    requestAnimationFrame(()=>z.classList.add("on"));
    timer.push(setTimeout(showTerm,quick?50:1500));
    $("#term-abort").focus({preventScroll:true});}
  function showTerm(){const t=$("#term");t.hidden=false;const out=$("#term-out");let i=0;const quick=reduce.matches;
    const step=()=>{if(i<lines.length){out.textContent+=(i?"\n":"")+lines[i];i++;if(i===3)$("#term-status").textContent="OPEN";timer.push(setTimeout(step,quick?0:(lines[i-1]===""?250:520)))}else{$("#term-enter").hidden=false;$("#term-enter").focus({preventScroll:true});$("#term-status").textContent="READY"}};
    quick?(out.textContent=lines.join("\n"),$("#term-enter").hidden=false,$("#term-status").textContent="READY",$("#term-enter").focus({preventScroll:true})):step();}
  function end(go){clearTimers();const z=$("#zoom");z.classList.remove("on","instant");z.hidden=true;document.body.classList.remove("zooming");running=false;
    if(go)location.hash="briefing";else{orbit.setActive(location.hash===""||location.hash==="#home");$("#satBtn").focus({preventScroll:true})}}
  function init(){const btn=$("#satBtn");btn.addEventListener("click",start);
    $("#term-enter").addEventListener("click",()=>end(true));$("#term-abort").addEventListener("click",()=>end(false));
    document.addEventListener("keydown",e=>{if(running&&e.key==="Escape")end(false)});}
  return {init,start,end,state:()=>({running})};
})();

/* ===== card explorer: tap a card, it grows into its full benefit list ===== */
const ISS_NAME={amex:"American Express",chase:"Chase",bofa:"Bank of America",capone:"Capital One",citi:"Citi"};
const BX_TOP=["plat","gold","schwab","csr","csp","aspire","deltares","brilliant"];
/* drawn in each card's general colour; not the banks' artwork. [from, to, dark ink?] */
const BX_LOOK={plat:["#dfe4ea","#8d98a8",1],schwab:["#d3d9e0","#7b8797",1],gold:["#ecca74","#a57a1c",1],aspire:["#2c2c33","#0f0f13"],surpass:["#41609f","#1f2f55"],brilliant:["#6d5a3c","#1f1b17"],
  deltares:["#4a2460","#120d18"],deltaplat:["#bcc4cd","#808995",1],bcp:["#1f66c4","#0c3d84"],csr:["#1d4a80","#0a1c36"],csp:["#2463c7","#0a2c66"],cfu:["#2f6fd0","#173f8c"],cff:["#2f5fae","#1f4380"],
  hyatt:["#466684","#1c3148"],boundless:["#8a3535","#351414"],ihg:["#6b4c2c","#22201f"],ritz:["#34505f","#0d151c"],ba:["#1b2e75","#7d1624"],united:["#2a5fb8","#102f6e"],unitedclub:["#343a47","#0b0d12"],unitedquest:["#27408f","#0e1a45"],swpriority:["#304cb2","#8f1d1d"],vx:["#434d5e","#12161d"],
  strata:["#0f6f92","#093a57"],ascent:["#14708a","#0a3848"],summit:["#2f6377","#0d1c25"]};
const bxLook=c=>{const l=BX_LOOK[c.id]||["#1d2c4a","#0d1628"];return{style:`--c1:${l[0]};--c2:${l[1]}`,dk:l[2]?" dk":""}};
const bxShort=c=>SHORT[c.id]||c.name;
const bxCredits=c=>c.ben.filter(b=>b.quant).reduce((s,b)=>s+annual(b),0);
const bxCerts=c=>{const k={night:0,companion:0};c.ben.forEach(b=>{if(b.cert)k[b.cert]++});return k};
const bxCertTxt=k=>[k.night?(k.night>1?k.night+" free nights":"Free night"):"",k.companion?"Companion ticket":""].filter(Boolean);
function bxHeadline(c){const y=bxCredits(c),p=[];if(y)p.push(`${fmt(Math.round(y))}/yr in credits`);p.push(...bxCertTxt(bxCerts(c)));
  if(!p.length){const a=c.ben.find(b=>!b.quant);p.push(a?a.name:"See the benefits")}return p}
const BX_FEE={"mla-scra":"waived for active duty by this bank's policy","scra":"not waived: this bank applies the SCRA only","unk":"waiver not confirmed, so ask the bank"};
function bxTile(c){const l=bxLook(c),h=bxHeadline(c);
  return `<button type="button" class="bx-card${l.dk}" style="${l.style}" data-bx="${c.id}" data-find="${esc((c.name+" "+ISS_NAME[c.issuer]+" "+c.ben.map(b=>b.name+" "+(b.cert?CERT_LABEL[b.cert]:"")+" "+(b.grp&&GROUPS[b.grp]?GROUPS[b.grp].label:"")+" "+(b.note||"")+" "+(b.when||"")).join(" ")+" "+(c.notes||"")).toLowerCase())}" aria-haspopup="dialog"><span class="bx-top"><span>${ISS_NAME[c.issuer]}</span><span class="bx-chip" aria-hidden="true"></span></span><span class="bx-name">${esc(bxShort(c))}</span><span class="bx-val"><span>${esc(h[0])}</span>${h[1]?`<span>+ ${esc(h[1].toLowerCase())}</span>`:""}</span><span class="sr bx-sr"></span></button>`}
function bxLi(b){const amt=b.quant?(b.per==="y4"?fmt(b.amt)+" every 4 years":fmt(b.amt)+" a year"):"";
  const paid=b.quant&&PER_N_[b.per]&&!/\$/.test(b.note||"")?`Paid ${perStr(b)}. `:"";
  const tags=(b.enroll?'<span class="status warn">Enroll first</span>':"")+(STL[b.st]||"");
  const note=[paid+(b.when||b.note||"")].join("").trim();
  return `<li><span class="bxd-bn">${esc(b.name)}</span><span class="bxd-amt">${amt}</span>${tags||note?`<span class="bxd-note">${tags}${esc(note)}</span>`:""}</li>`}
function bxDetail(c){const l=bxLook(c),y=bxCredits(c),k=bxCerts(c),have=plan.cards.some(h=>h.card===c.id);
  const credits=c.ben.filter(b=>b.quant),certs=c.ben.filter(b=>b.cert),perks=c.ben.filter(b=>!b.quant&&!b.cert);
  const stats=[y?`Up to ${fmt(Math.round(y))}/yr in credits`:"",...bxCertTxt(k)].filter(Boolean);
  const sec=(t,list)=>list.length?`<div class="bxd-sec"><h4>${t}</h4><ul>${list.map(bxLi).join("")}</ul></div>`:"";
  const fee=c.fee?`<b>${fmt(c.fee)} annual fee</b>, ${BX_FEE[c.mil]}. ${esc(MIL_TXT[c.mil])}`:`<b>No annual fee.</b>`;
  const au=c.auFee?` Authorized users cost ${fmt(c.auFee)} each.`:"";
  let host="";try{host=new URL(c.src).hostname.replace(/^www\./,"")}catch(e){}
  return `<div class="bxd-head${l.dk}" style="${l.style}"><button type="button" class="bxd-x" data-bxclose aria-label="Close">&times;</button>
    <span class="bx-top"><span class="bx-chip" aria-hidden="true"></span><span>${ISS_NAME[c.issuer]}</span></span>
    <h3 id="bxd-t">${esc(c.name)}</h3><div class="bxd-stats">${stats.map(s=>`<span>${esc(s)}</span>`).join("")}</div></div>
   <div class="bxd-body" tabindex="-1"><p class="bxd-fee">${fee}${au}</p>
    ${sec("Statement credits",credits)}${sec("Free nights and companion tickets",certs)}${sec("Perks",perks)}
    ${c.notes?`<div class="bxd-sec"><h4>Good to know</h4><p class="bxd-note" style="margin:0">${esc(c.notes)}</p></div>`:""}
    <p class="bxd-src">Read from ${esc(host)} on ${BEN_VERIFIED}. Banks change benefits, so check the bank's page before you apply.${c.ben.length<3?" This list covers the card's headline benefit; the bank's page has its earning rates and smaller perks.":""}</p></div>
   <div class="bxd-foot"><p class="bxd-msg" role="status">${have?"In your cards.":""}</p>
    <a class="btn" href="${esc(c.src)}" target="_blank" rel="noopener noreferrer">Bank's page</a>
    <button type="button" class="btn primary" data-bxadd="${c.id}"${have?' data-done="1"':""}>${have?"Go to calculator":"Add to my cards"}</button></div>`}
function initExplorer(){
  const dlg=$("#bxd"),box=$("#bxdIn");let from=null;
  const still=()=>matchMedia("(prefers-reduced-motion:reduce)").matches||!dlg.animate;
  const delta=()=>{if(!from||!from.isConnected)return null;const a=from.getBoundingClientRect(),b=dlg.getBoundingClientRect();if(!a.width||!b.width)return null;
    return `translate(${a.left+a.width/2-(b.left+b.width/2)}px,${a.top+a.height/2-(b.top+b.height/2)}px) scale(${a.width/b.width},${a.height/b.height})`};
  $("#bxver").textContent=BEN_VERIFIED;
  const byId=id=>CARDS.find(c=>c.id===id);
  $("#bxTop").innerHTML=BX_TOP.map(id=>bxTile(byId(id))).join("");
  const rest=CARDS.filter(c=>!BX_TOP.includes(c.id)),big=["amex","chase"];
  $("#bxAll").innerHTML=[...big.map(k=>["More from "+ISS_NAME[k],rest.filter(c=>c.issuer===k)]),["From other banks",rest.filter(c=>!big.includes(c.issuer))]].map(([t,list])=>
    list.length?`<div class="bx-group"><h3 class="bx-h">${t}</h3><div class="bx-grid">${list.map(bxTile).join("")}</div></div>`:"").join("");
  function openCard(id,tile){const c=byId(id);if(!c)return;from=tile||null;box.innerHTML=bxDetail(c);dlg.showModal();box.querySelector(".bxd-body").scrollTop=0;
    const t=still()?null:delta();if(t)dlg.animate([{transform:t,opacity:.5},{transform:"none",opacity:1}],{duration:340,easing:"cubic-bezier(.2,.8,.2,1)"})}
  function closeCard(){if(!dlg.open)return;const t=still()?null:delta();
    if(!t){dlg.close();return}
    const a=dlg.animate([{transform:"none",opacity:1},{transform:t,opacity:0}],{duration:220,easing:"cubic-bezier(.4,0,.8,.4)"});const done=()=>{if(dlg.open)dlg.close()};a.onfinish=a.oncancel=done;setTimeout(done,280)}
  window.openCardInfo=openCard;
  $("#bx").addEventListener("click",e=>{const t=e.target.closest("[data-bx]");if(t){openCard(t.dataset.bx,t);return}
    if(e.target.closest("[data-bxclose]")||e.target===dlg){closeCard();return}
    const add=e.target.closest("[data-bxadd]");if(add){if(add.dataset.done){dlg.close();$("#bcalc").scrollIntoView({block:"start"});return}
      addCard(add.dataset.bxadd);add.dataset.done="1";add.textContent="Go to calculator";box.querySelector(".bxd-msg").textContent="Added to your cards."}});
  dlg.addEventListener("cancel",e=>{e.preventDefault();closeCard()});
  dlg.addEventListener("close",()=>{if(from&&from.isConnected)from.focus({preventScroll:true})});
  $("#bxq").addEventListener("input",e=>{const q=e.target.value.trim().toLowerCase();let n=0;
    $$("#bx .bx-card").forEach(t=>{const on=!q||t.dataset.find.includes(q);t.hidden=!on;if(on)n++});
    $("#bxWrap").classList.toggle("q",!!q);show($("#bxNone"),!n);const k=$("#bxCount");show(k,!!q&&n>0);k.textContent=q?`${n} card${n>1?"s":""} mention${n>1?"":"s"} “${q}”`:""});
}
function initBriefing(){
  renderCardGuide();initExplorer();
  const ISSUERS=[["amex","American Express"],["chase","Chase"],["bofa","Bank of America"],["capone","Capital One"],["citi","Citi"]];
  const pick=$("#cardPick");
  pick.insertAdjacentHTML("beforeend",ISSUERS.map(([k,l])=>`<optgroup label="${l}">${CARDS.filter(c=>c.issuer===k).sort((x,y)=>shortName({card:x.id,name:x.name}).localeCompare(shortName({card:y.id,name:y.name}))).map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join("")}</optgroup>`).join(""));
  let byKey=false;
  const add=()=>{if(pick.value){addCard(pick.value);pick.value=""}show($("#cardAdd"),false)};
  pick.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();add()}else byKey=true});
  pick.addEventListener("pointerdown",()=>{byKey=false});
  pick.addEventListener("change",()=>{if(!byKey)add();else show($("#cardAdd"),!!pick.value)});
  $("#cardAdd").addEventListener("click",add);
  $("#cardMax").addEventListener("click",maxHousehold);$("#cardsMore").addEventListener("click",()=>{const b=$("#cardsList");if(b.dataset.all)delete b.dataset.all;else b.dataset.all="1";renderCards()});$("#cardCore").addEventListener("click",coreThree);
  $("#cardsList").addEventListener("change",onCardField);
  $("#cardsList").addEventListener("click",e=>{const rm=e.target.closest("[data-ccrm]");if(rm){pressPreset(null);plan.cards.splice(+rm.dataset.ccrm,1);renderCards();recalcCards()}});
  $("#bc-nowaiver").addEventListener("change",recalcCards);
  egg.init();
}
