// Public venue data only. Never put private trip details in this file (the repo is public).
// Coordinates checked against OpenStreetMap on 2026-11-29. `approx: true` = street-level or square-level pin.
// `szisi` = recommended by Szisi, our local friend ("" = approved without comment).
// `guide: true` / `tip` = from r/budapest's "unnecessarily long guide to Budapest" (read 2026-11-29).
// `hours` = OpenStreetMap opening_hours (fetched 2026-11-29, may be out of date). `outdoor: true` = no roof.

export const CATEGORIES = {
  food: { emoji: '🍲', label: 'Food', color: '#E8735A' },
  breakfast: { emoji: '🥐', label: 'Bakeries', color: '#E9B44C' },
  brunch: { emoji: '🍳', label: 'Brunch', color: '#F29E4C' },
  coffee: { emoji: '☕', label: 'Coffee', color: '#B07D5B' },
  sweets: { emoji: '🍰', label: 'Cake', color: '#E58FB0' },
  bars: { emoji: '🍺', label: 'Bars', color: '#D9A520' },
  beer: { emoji: '🍻', label: 'Craft beer', color: '#C98B2B' },
  wine: { emoji: '🍷', label: 'Wine bars', color: '#B5475E' },
  cocktails: { emoji: '🍸', label: 'Cocktails', color: '#E0609A' },
  clubs: { emoji: '🪩', label: 'Clubs & gigs', color: '#9B7FE0' },
  baths: { emoji: '♨️', label: 'Baths', color: '#4FA3C7' },
  culture: { emoji: '🏛️', label: 'Culture', color: '#6FAF7B' },
  christmas: { emoji: '🎄', label: 'Christmas', color: '#D64545' },
  winter: { emoji: '⛸️', label: 'Winter', color: '#7FB3D5' },
  shops: { emoji: '🛍️', label: 'Shops', color: '#8A8FA3' },
};

export const GUIDE_URL = "https://www.reddit.com/r/budapest/wiki/index/guide-to-budapest/";

export const PLACES = [
  {
    "id": 1,
    "name": "Csendes Létterem",
    "cat": "bars",
    "lat": 47.492812,
    "lon": 19.060383,
    "desc": "Eclectic ruin bar with vintage decor.",
    "szisi": "Recommended ruin bar.",
    "hours": "Mo-Fr 12:00-00:00; Sa 14:00-00:00, Su 16:00-00:00",
    "query": "Csendes Létterem, Budapest, Hungary",
    "tip": "A haunt that's still frequented by locals. Dingy, a bit dirty, \"but we love it. Let us keep this one.\""
  },
  {
    "id": 2,
    "name": "Gozsdu Udvar",
    "cat": "bars",
    "lat": 47.499344,
    "lon": 19.058694,
    "desc": "Courtyard passage with bars and nightlife.",
    "szisi": "It's a street with a lot of bars and clubs.",
    "outdoor": true,
    "query": "Gozsdu Udvar, Budapest, Hungary",
    "tip": "Listed as one of the must-see ruin-bar spots in the inner city."
  },
  {
    "id": 3,
    "name": "Szimpla Kert",
    "cat": "bars",
    "lat": 47.4969,
    "lon": 19.0633,
    "desc": "Iconic ruin bar for an evening drink.",
    "szisi": "Ruin bar - cool place to have pre-drinks.",
    "hours": "Mo-Fr 15:00-04:00; Sa 12:00-04:00; Su 09:00-04:00",
    "query": "Szimpla Kert, Budapest, Hungary",
    "tip": "Crowded, pricey and touristy, but you'll go anyway. Wait in line, have one craft beer at LABoR upstairs, look around, leave. For a calm visit, go to the farmers' market on weekend mornings."
  },
  {
    "id": 4,
    "name": "New York Café",
    "cat": "coffee",
    "lat": 47.49868,
    "lon": 19.07046,
    "desc": "Ornate historic coffee house. Check reservations.",
    "szisi": "Very very pretty - try to make a reservation in advance, otherwise u have to wait a lot in a queue. (It's expensive but a very cool way to have a fancy coffee.)",
    "hours": "Mo-Su 08:00-24:00",
    "query": "New York Café, Budapest, Hungary"
  },
  {
    "id": 5,
    "name": "Parasztkonyha · Október 6.",
    "cat": "food",
    "lat": 47.499522,
    "lon": 19.051384,
    "desc": "Traditional Hungarian cuisine.",
    "szisi": "Traditional food, very typical Hungarian decoration - I would recommend to eat here: tojásos galuska tarjával - it's my personal favorite.",
    "hours": "Mo-Th 17:00-23:00; Fr-Su 12:00-23:00",
    "query": "Parasztkonyha, Október 6. utca 3, Budapest, Hungary"
  },
  {
    "id": 6,
    "name": "For Sale Pub · Vámház",
    "cat": "food",
    "lat": 47.487595,
    "lon": 19.058202,
    "desc": "Rustic pub serving Hungarian food.",
    "szisi": "Traditional Hungarian food. (I believe they don't do reservations - the portions are big - so think that 1 dish can be shared between 2 easily.)",
    "hours": "Mo-Su 12:00-01:00",
    "query": "For Sale Pub, Vámház körút 2, Budapest, Hungary",
    "tip": "Aimed squarely at tourists and there's often a line, but the gulyás for two is great and the interior is very photogenic."
  },
  {
    "id": 7,
    "name": "St. Stephen’s Basilica",
    "cat": "culture",
    "lat": 47.50051,
    "lon": 19.05349,
    "desc": "Historic basilica in central Pest.",
    "szisi": "Xmas market in front.",
    "query": "St. Stephen’s Basilica (Szent István-bazilika), Budapest, Hungary",
    "tip": "With the Dohány Street Synagogue, the guide's pick for religious landmarks."
  },
  {
    "id": 8,
    "name": "Rudas Thermal Bath",
    "cat": "baths",
    "lat": 47.48907,
    "lon": 19.04791,
    "desc": "Thermal bathing on the Buda side.",
    "szisi": "",
    "hours": "Su-Th 06:00-20:00, Fr,Sa 06:00-03:00",
    "query": "Rudas Thermal Bath (Rudas Gyógyfürdő), Budapest, Hungary",
    "tip": "Second-best bath while Gellért is closed. Tue women only, Wed men only. Turkish bath: separate times for men and women on Mon, Thu and Fri 6:00–11:00, co-ed after 11:00 and all weekend. Rooftop hot tub with a river view."
  },
  {
    "id": 9,
    "name": "Széchenyi Thermal Bath",
    "cat": "baths",
    "lat": 47.5187,
    "lon": 19.08203,
    "desc": "Large thermal bath complex in City Park.",
    "szisi": "",
    "hours": "Mo-Th 07:00-20:00; Fr 07:00-22:00; Sa,Su 08:00-20:00",
    "query": "Széchenyi Thermal Bath (Széchenyi Gyógyfürdő), Budapest, Hungary",
    "tip": "Largest bath and the favourite with foreigners. Skip the 'Sparty' nights: wildly overpriced and aimed only at visitors."
  },
  {
    "id": 10,
    "name": "City Park Ice Rink",
    "cat": "winter",
    "lat": 47.51501,
    "lon": 19.08035,
    "desc": "Outdoor ice rink; check seasonal opening.",
    "szisi": "Around this u have Heroes' Square, Vajdahunyad Castle, and around the castle 100% there will be a Xmas market.",
    "szisiNear": [
      15,
      16
    ],
    "hours": "Mo-Fr 09:00-13:00,17:00-21:00; Sa 10:00-14:00,16:00-21:00; Su 10:00-14:00,16:00-20:00",
    "outdoor": true,
    "query": "City Park Ice Rink (Városligeti Műjégpálya), Budapest, Hungary",
    "tip": "In winter the City Park lake turns into the city's largest ice rink."
  },
  {
    "id": 11,
    "name": "Ötkert",
    "cat": "clubs",
    "lat": 47.5004,
    "lon": 19.0486,
    "desc": "Nightclub in central Pest.",
    "szisi": "Nightclub.",
    "hours": "Tu-Sa 23:00-05:00",
    "query": "Ötkert, Budapest, Hungary",
    "tip": "Listed under mainstream clubs."
  },
  {
    "id": 12,
    "name": "Morrison’s 2",
    "cat": "clubs",
    "lat": 47.5121,
    "lon": 19.0504,
    "desc": "Multi-room nightlife venue.",
    "szisi": "Nightclub.",
    "hours": "Mo-Sa 17:00-05:00",
    "query": "Morrison’s 2, Budapest, Hungary"
  },
  {
    "id": 13,
    "name": "Instant-Fogas Complex",
    "cat": "clubs",
    "lat": 47.5006,
    "lon": 19.0655,
    "desc": "Large nightlife complex with multiple rooms.",
    "szisi": "Nightclub.",
    "hours": "Mo-Su 16:00-06:00",
    "query": "Instant-Fogas Complex, Budapest, Hungary",
    "tip": "18 bars, 6 dance floors and 2 gardens in condemned buildings. Staff are nice, but bouncers are on a hair trigger."
  },
  {
    "id": 14,
    "name": "Párisi Udvar Hotel Budapest",
    "cat": "coffee",
    "lat": 47.49337,
    "lon": 19.05478,
    "desc": "Historic passage and elegant cafe setting.",
    "szisi": "Less popular than New York Café - but super pretty.",
    "query": "Párisi Udvar Hotel Budapest, Budapest, Hungary"
  },
  {
    "id": 15,
    "name": "Heroes’ Square",
    "cat": "culture",
    "lat": 47.51477,
    "lon": 19.0776,
    "desc": "Monumental public square near City Park.",
    "outdoor": true,
    "query": "Heroes’ Square (Hősök tere), Budapest, Hungary"
  },
  {
    "id": 16,
    "name": "Vajdahunyad Castle",
    "cat": "culture",
    "lat": 47.51536,
    "lon": 19.08188,
    "desc": "Castle complex in City Park.",
    "outdoor": true,
    "query": "Vajdahunyad Castle (Vajdahunyad vára), Budapest, Hungary",
    "tip": "In City Park, next door to the new House of Music and Museum of Ethnography."
  },
  {
    "id": 17,
    "name": "Pozsonyi Kisvendéglő",
    "cat": "food",
    "lat": 47.51606,
    "lon": 19.049796,
    "desc": "Old-school neighborhood Hungarian cooking; Reddit mentions it repeatedly, but reviews on service and consistency are mixed. Check the menu and bill.",
    "query": "Pozsonyi Kisvendéglő, Radnóti Miklós utca 38, Budapest, Hungary",
    "website": "https://pozsonyi-kisvendeglo.eatbu.com/?lang=hu",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1n6cuh9/family_trip_to_budapest_where_should_we_try/",
      "https://www.reddit.com/r/budapest/comments/1k2d0zy/how_to_experience_the_most_out_of_hungarian/",
      "https://www.reddit.com/r/budapest/comments/18r607l/best_gulyas_in_budapest/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 18,
    "name": "Flórián tér Lángosos",
    "cat": "food",
    "lat": 47.54083,
    "lon": 19.0391,
    "approx": true,
    "desc": "No-frills potato-dough lángos in the underpass. Try sour cream and cheese, or the cabbage-filled version. Reddit strongly recommends it; pin marks the square, not the exact stall.",
    "outdoor": true,
    "query": "Flórián tér Lángosos, Flórián tér 1, pedestrian underpass, Óbuda, Budapest, Hungary",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1y185nz/l%C3%A1ngos_recommendation/",
      "https://www.reddit.com/r/budapest/comments/1uizzs3/places_to_eat_dobostorta_langos_and_other_recs/"
    ],
    "checked": "2026-11-29",
    "tip": "Locals eat lángos with salt, garlic, sour cream and/or cheese only. Sausage, kebab or Nutella toppings are for tourists."
  },
  {
    "id": 19,
    "name": "Bors Gasztrobár",
    "cat": "food",
    "lat": 47.49673,
    "lon": 19.06355,
    "desc": "Quick street food, especially soups and grilled baguettes. A casual stop near Szimpla rather than a formal Hungarian dinner.",
    "hours": "Mo-Su 11:30-21:00",
    "query": "Bors Gasztrobár, Kazinczy utca 10, Budapest, Hungary",
    "website": "https://www.tripadvisor.es/Restaurant_Review-g274887-d3700225-Reviews-Bors_GasztroBar-Budapest_Central_Hungary.html",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1n6cuh9/family_trip_to_budapest_where_should_we_try/"
    ],
    "checked": "2026-11-29",
    "tip": "Soups and sandwiches with a cult following."
  },
  {
    "id": 20,
    "name": "Szaletly",
    "cat": "food",
    "lat": 47.508857,
    "lon": 19.094827,
    "desc": "Modern Hungarian cooking outside the party district. Several Reddit users praise the food; a good candidate for a more considered dinner. Check booking.",
    "hours": "Mo-Su 12:00-23:00",
    "query": "Szaletly, Stefánia út 93, Budapest, Hungary",
    "website": "https://szaletly.hu/contact",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1n6cuh9/family_trip_to_budapest_where_should_we_try/",
      "https://www.reddit.com/r/rs_x/comments/1xzrtnj/any_good_budapest_recs/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 21,
    "name": "Veli Bej Bath",
    "cat": "baths",
    "lat": 47.519137,
    "lon": 19.037736,
    "desc": "Small Ottoman-style indoor bath. Reddit visitors describe it as calmer than the famous spas; limited capacity and session times mean checking before you go.",
    "hours": "Mo-Su 06:00-12:00, 15:00-21:00",
    "query": "Veli Bej Bath, Árpád fejedelem útja 7, Budapest, Hungary",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1w0z0ph/happy_place_in_budapest/",
      "https://www.reddit.com/r/budapest/comments/1ky35yh",
      "https://www.reddit.com/r/budapest/comments/18iwf98/thermal_bath/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 22,
    "name": "Dandár Thermal Bath",
    "cat": "baths",
    "lat": 47.47638,
    "lon": 19.07107,
    "desc": "A smaller, more everyday neighborhood bath. A May 2026 Reddit discussion recommends weekday mornings; pair with a walk along Mester utca.",
    "hours": "09:00-19:00; Th 09:00-22:00",
    "query": "Dandár Thermal Bath, Dandár utca 5–7, Budapest, Hungary",
    "website": "https://www.dandarfurdo.hu/en/",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1t4kmow/want_to_feel_hungary/",
      "https://www.reddit.com/r/budapest/comments/15iebr6/nonturistic_ruin_bars_and_thermal_baths/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 23,
    "name": "Lukács Thermal Bath",
    "cat": "baths",
    "lat": 47.51778,
    "lon": 19.0369,
    "desc": "A traditional Buda bath often suggested as an alternative to Széchenyi. Go early for a better chance of quiet; it can still get busy.",
    "hours": "07:00-19:00; Tu 07:00-22:00",
    "query": "Lukács Thermal Bath, Frankel Leó út 25–29, Budapest, Hungary",
    "website": "https://www.lukacsfurdo.hu/en",
    "community": [
      "https://www.reddit.com/r/budapest/comments/15iebr6/nonturistic_ruin_bars_and_thermal_baths/",
      "https://www.reddit.com/r/budapest/comments/1ky35yh",
      "https://www.reddit.com/r/rs_x/comments/1xzrtnj/any_good_budapest_recs/"
    ],
    "checked": "2026-11-29",
    "tip": "The guide isn't a fan: plain, and tourists mostly go because it's free with the Budapest Card. Rudas or Széchenyi are better."
  },
  {
    "id": 24,
    "name": "Szabó Ervin Central Library",
    "cat": "culture",
    "lat": 47.48945,
    "lon": 19.0649,
    "desc": "Historic palace reading rooms and a beautiful indoor escape on a cold day. Official visitor tickets are available during opening hours; check current details.",
    "hours": "Mo-Fr 10:00-20:00; Sa 10:00-16:00; PH off",
    "query": "Szabó Ervin Central Library, Szabó Ervin tér 1, Budapest, Hungary",
    "website": "https://fszek.hu/en/kozponti/szolgaltatasok/lista",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1w0z0ph/happy_place_in_budapest/",
      "https://www.reddit.com/r/budapest/comments/1w0ps4w/hely_tanul%C3%A1sra_budapesten/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 25,
    "name": "Gül Baba’s Tomb",
    "cat": "culture",
    "lat": 47.51598,
    "lon": 19.03493,
    "desc": "Quiet Ottoman heritage site above Buda with views over the city. Expect an uphill walk; check museum hours. Gardens are seasonal.",
    "hours": "Tu-Su 10:00-18:00",
    "outdoor": true,
    "query": "Gül Baba’s Tomb, Mecset utca 14, Budapest, Hungary",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1w0z0ph/happy_place_in_budapest/",
      "https://www.reddit.com/r/budapest/comments/1vxdnck/budapesti_nyaral%C3%A1s_budapestik%C3%A9nt/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 26,
    "name": "Advent Óbudán",
    "cat": "christmas",
    "lat": 47.540874,
    "lon": 19.045384,
    "desc": "Neighborhood Christmas market, smaller than the central ones. Reddit is mixed about whether it merits a special journey, but it makes sense combined with other Óbuda stops. 27 Nov–23 Dec 2026; check daily programme.",
    "outdoor": true,
    "query": "Advent Óbudán, Fő tér, Óbuda, Budapest, Hungary",
    "website": "https://www.adventobudan.hu/helyszin/fo-ter/",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1xuac5y/first_solo_trip_to_budapest_looking_for_local/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 27,
    "name": "Gettó Gulyás",
    "cat": "food",
    "lat": 47.497417,
    "lon": 19.062441,
    "desc": "Popular Hungarian stews and goulash in the Jewish Quarter. Reddit recommendations are divided: some love it, others find it overpriced or less good than before. Reserve if you decide to go.",
    "hours": "Mo, Tu, Th, Su 12:00-22:30; We 12:00-23:30; Fr, Sa 12:00-23:00",
    "query": "Gettó Gulyás, Wesselényi utca 18, Budapest, Hungary",
    "website": "https://gettogulyas.hu/",
    "community": [
      "https://www.reddit.com/r/budapest/comments/170so5l/restaurant_that_represents_hungarian_cuisine/",
      "https://www.reddit.com/r/budapest/comments/1tsbpd4/where_can_i_find_best_goulash_in_budapest/",
      "https://www.reddit.com/r/budapest/comments/1n6cuh9/family_trip_to_budapest_where_should_we_try/"
    ],
    "checked": "2026-11-29",
    "tip": "Listed as progressive Hungarian."
  },
  {
    "id": 28,
    "name": "Bambi Eszpresszó",
    "cat": "coffee",
    "lat": 47.512518,
    "lon": 19.037895,
    "desc": "Old-school café and bar on the Buda side. Recommended for its retro atmosphere rather than a fancy coffee experience.",
    "hours": "Mo-Fr 07:00-22:00; Sa, Su 09:00-22:00",
    "query": "Bambi Eszpresszó, Frankel Leó út 2–4, Budapest, Hungary",
    "community": [
      "https://www.reddit.com/r/budapest/comments/vh6glc",
      "https://www.reddit.com/r/rs_x/comments/1xzrtnj/any_good_budapest_recs/"
    ],
    "checked": "2026-11-29",
    "tip": "A socialist-era remnant, mostly unchanged since the '60s. Staff attentiveness varies widely; the atmosphere makes up for it."
  },
  {
    "id": 29,
    "name": "Élesztő",
    "cat": "beer",
    "lat": 47.483581,
    "lon": 19.072622,
    "desc": "Craft beer stop in Ferencváros, suggested in a 2026 local discussion. A different evening from the big ruin-bar clubs.",
    "hours": "Mo,Tu 00:00-01:00,15:00-24:00; We,Th 00:00-02:00,15:00-24:00; Fr-Su 00:00-03:00,15:00-24:00",
    "query": "Élesztő, Tűzoltó utca 22, Budapest, Hungary",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1r0m603/a_weekend_in_budapest/",
      "https://www.reddit.com/r/askhungary/comments/1r645zl/tudtok_n%C3%A9mi_szem%C3%A9lyes_tapasztalatot_%C3%ADrni_az/"
    ],
    "checked": "2026-11-29",
    "tip": "Great beers, so-so food, a bit pricey, a bit dirty, and \"cold as hell in wintertime (even inside)\". Dress warm."
  },
  {
    "id": 30,
    "name": "Café Csiga",
    "cat": "coffee",
    "lat": 47.493381,
    "lon": 19.072563,
    "desc": "Relaxed café-bar for food or a drink near Rákóczi tér. Two recent community threads recommend it; one visitor said they returned for the food.",
    "query": "Café Csiga, Vásár utca 2, Budapest, Hungary",
    "website": "https://www.tripadvisor.es/Restaurant_Review-g274887-d758219-Reviews-Cafe_Csiga-Budapest_Central_Hungary.html",
    "community": [
      "https://www.reddit.com/r/rs_x/comments/1xzrtnj/any_good_budapest_recs/",
      "https://www.reddit.com/r/rs_x/comments/1wn6k3b/budapest_recommendations/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 31,
    "name": "Rumpus Tiki Bar",
    "cat": "cocktails",
    "lat": 47.499626,
    "lon": 19.059347,
    "desc": "Themed tropical cocktail bar. A recommendation in r/cocktails suggests booking. Not a hidden local pub; go for the experience.",
    "query": "Rumpus Tiki Bar, Király utca 19, Budapest, Hungary",
    "website": "https://rumpustiki.com/",
    "community": [
      "https://www.reddit.com/r/cocktails/comments/1gamiwr/cocktail_bars_in_budapest/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 32,
    "name": "Budapest Baristas · Pest",
    "cat": "brunch",
    "lat": 47.492546,
    "lon": 19.060528,
    "approx": true,
    "desc": "Specialty coffee and brunch. A visitor who spent three months in Budapest recommended the eggs Benedict options. This is the Pest branch.",
    "hours": "Mo-Fr 07:30-19:00; Sa,Su 09:00-19:00",
    "query": "Budapest Baristas · Pest, Múzeum körút 15, Budapest, Hungary",
    "website": "https://budapestbaristas.hu/kapcsolat-en",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1lon0mo/budapest_food_recommendations/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 33,
    "name": "Vörösmarty Christmas Market",
    "cat": "christmas",
    "lat": 47.49675,
    "lon": 19.05054,
    "desc": "Central Christmas market. Go for the lights and festive atmosphere; recent Reddit comments warn about expensive food and drinks. The city says crafts and little train run until 28 Dec 2026.",
    "outdoor": true,
    "query": "Vörösmarty Christmas Market, Vörösmarty tér, District V, Budapest, Hungary",
    "website": "https://budapest.hu/karacsony2026",
    "community": [
      "https://www.reddit.com/r/budapest/comments/1xuac5y/first_solo_trip_to_budapest_looking_for_local/"
    ],
    "checked": "2026-11-29",
    "tip": "Free themed walking tours leave daily from the lion fountain on Vörösmarty tér. Suggested tip 2,000–2,500 Ft each, less is fine."
  },
  {
    "id": 34,
    "name": "Cirkusz",
    "cat": "brunch",
    "lat": 47.49842,
    "lon": 19.06158,
    "desc": "Popular all-day brunch; Reddit users warn it can be packed with tourists. Try the Benedicts.",
    "query": "Cirkusz, Dob utca 25, Budapest, Hungary",
    "website": "https://cirkuszbp.hu/",
    "community": [
      "https://www.reddit.com/r/budapest/comments/18kd0o9"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 35,
    "name": "Horizont",
    "cat": "brunch",
    "lat": 47.498885,
    "lon": 19.070279,
    "desc": "Reddit suggestion for brunch opposite New York Cafe.",
    "hours": "Mo-Sa 08:00-16:00",
    "query": "Horizont, Erzsebet korut 13, Budapest, Hungary",
    "community": [
      "https://www.reddit.com/r/budapest/comments/18kd0o9"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 36,
    "name": "STIKA",
    "cat": "brunch",
    "lat": 47.5007,
    "lon": 19.06369,
    "desc": "All-day breakfast; reservation windows are listed on its official site.",
    "hours": "Mo-Fr 08:30-16:00; Sa-Su 08:00-16:00",
    "query": "STIKA, Dob utca 46/a, Budapest, Hungary",
    "website": "https://stikabudapest.com/",
    "community": [
      "https://www.reddit.com/r/budapest/comments/18kd0o9"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 37,
    "name": "Freyja · The Croissant Story",
    "cat": "breakfast",
    "lat": 47.499608,
    "lon": 19.073671,
    "desc": "Croissant specialist. Reddit users like the pastries but some find them expensive.",
    "hours": "Mo-Su 08:00-15:00",
    "query": "Freyja - The Croissant Story, Szovetseg utca 10-12, Budapest, Hungary",
    "website": "https://freyjacroissant.hu",
    "community": [
      "https://www.reddit.com/r/budapest/comments/18kd0o9",
      "https://www.reddit.com/r/budapest/comments/1fkf3ld/best_bakeries_and_chocolate_shops_in_budapest/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 38,
    "name": "VAJ Sas",
    "cat": "breakfast",
    "lat": 47.499158,
    "lon": 19.052253,
    "desc": "Artisan pastries and sandwiches; Reddit users praise VAJ but note higher prices. Central branch chosen.",
    "query": "VAJ Sas, Sas utca 2, Budapest, Hungary",
    "website": "https://www.vajbirodalom.hu/stores",
    "community": [
      "https://www.reddit.com/r/budapest/comments/18kd0o9",
      "https://www.reddit.com/r/budapest/comments/1fkf3ld/best_bakeries_and_chocolate_shops_in_budapest/"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 39,
    "name": "Béchamel",
    "cat": "brunch",
    "lat": 47.499685,
    "lon": 19.065612,
    "approx": true,
    "desc": "Breakfast classics, Turkish eggs and French toast. Check the official menu.",
    "query": "Béchamel, Akacfa utca 36, Budapest, Hungary",
    "website": "https://bechamel.hu/en/",
    "community": [
      "https://www.reddit.com/r/budapest/comments/18kd0o9"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 40,
    "name": "Lámpás Pub",
    "cat": "bars",
    "lat": 47.497597,
    "lon": 19.060765,
    "desc": "Basement pub with alternative atmosphere; recommended on Reddit for fair prices.",
    "query": "Lámpás Pub, Dob utca 15, Budapest, Hungary",
    "website": "https://www.facebook.com/lampaspub",
    "community": [
      "https://www.reddit.com/r/budapest/comments/16e1zd3"
    ],
    "checked": "2026-11-29"
  },
  {
    "id": 41,
    "name": "Pótkulcs",
    "cat": "bars",
    "lat": 47.509545,
    "lon": 19.061594,
    "desc": "Bohemian local bar, suggested as a smaller alternative to Szimpla. Check current events.",
    "hours": "Mo-Sa 17:00-01:00, Su 17:00-24:00",
    "query": "Pótkulcs, Csengery utca 65/b, Budapest, Hungary",
    "website": "https://potkulcs.eatbu.com/?lang=hu",
    "community": [
      "https://www.reddit.com/r/budapest/comments/16e1zd3"
    ],
    "checked": "2026-11-29",
    "tip": "The entrance is deliberately hard to find. Order pogácsa (salty pastry) with a Kőbányai beer, and wear proper shoes: the toilet leaks sometimes."
  },
  {
    "id": 42,
    "name": "Rosenstein",
    "cat": "food",
    "lat": 47.49837,
    "lon": 19.08222,
    "approx": true,
    "desc": "The guide calls it the best traditional Jewish-Hungarian restaurant in the country. Near Keleti station.",
    "hours": "Mo-Sa 12:00-23:00",
    "query": "Rosenstein Vendéglő, Mosonyi utca 3, Budapest",
    "guide": true
  },
  {
    "id": 43,
    "name": "Két Szerecsen",
    "cat": "food",
    "lat": 47.50284,
    "lon": 19.06085,
    "desc": "Cozy Hungarian bistro.",
    "hours": "Mo-Fr 08:30-23:30; Sa-Su 09:00-23:30",
    "query": "Két Szerecsen, Nagymező utca 14, Budapest",
    "guide": true
  },
  {
    "id": 44,
    "name": "Borkonyha Winekitchen",
    "cat": "food",
    "lat": 47.4995,
    "lon": 19.05244,
    "desc": "Business-casual fine dining with a Michelin star. Book ahead.",
    "hours": "Mo-Fr 18:00-24:00, Sa 12:00-24:00",
    "query": "Borkonyha Winekitchen, Sas utca 3, Budapest",
    "guide": true
  },
  {
    "id": 45,
    "name": "Stand25 Bisztró",
    "cat": "food",
    "lat": 47.49777,
    "lon": 19.0328,
    "desc": "Bib Gourmand bistro on the Buda side. Don't miss the goulash and the layered potatoes.",
    "hours": "Mo-Sa 12:00-16:00,17:30-24:00",
    "query": "Stand25 Bisztró, Attila út 10, Budapest",
    "guide": true
  },
  {
    "id": 46,
    "name": "Kispiac",
    "cat": "food",
    "lat": 47.50472,
    "lon": 19.05263,
    "desc": "Modern Hungarian.",
    "hours": "Tu-Sa 12:00-22:00",
    "query": "Kispiac Bisztró, Hold utca 13, Budapest",
    "guide": true
  },
  {
    "id": 47,
    "name": "Vén Hajó",
    "cat": "food",
    "lat": 47.49745,
    "lon": 19.04652,
    "desc": "Restaurant ship with a big river panorama and well-done Hungarian food. Touristy, but memorable.",
    "hours": "Mo-We 16:00-22:00; Th-Su 12:00-22:00",
    "query": "Vén Hajó Étterem, Vigadó tér, Budapest",
    "guide": true
  },
  {
    "id": 48,
    "name": "Tüköry",
    "cat": "food",
    "lat": 47.50519,
    "lon": 19.05256,
    "desc": "Traditional Hungarian on a budget.",
    "hours": "Mo-Fr 11:00-23:00; Sa,Su 11:00-22:00",
    "query": "Tüköry Étterem, Hold utca 15, Budapest",
    "guide": true
  },
  {
    "id": 49,
    "name": "Ruben",
    "cat": "food",
    "lat": 47.49308,
    "lon": 19.0599,
    "desc": "Traditional Hungarian on a budget.",
    "hours": "Mo-Su 12:00-22:00",
    "query": "Ruben Étterem, Magyar utca 12, Budapest",
    "guide": true
  },
  {
    "id": 50,
    "name": "Dobrumba",
    "cat": "food",
    "lat": 47.4969,
    "lon": 19.05991,
    "desc": "Arabic and Middle Eastern cooking.",
    "hours": "Su-Th 12:00-00:00; Fr-Sa 12:00-02:00",
    "query": "Dobrumba, Budapest",
    "guide": true
  },
  {
    "id": 51,
    "name": "Kashmiri Büfé",
    "cat": "food",
    "lat": 47.47335,
    "lon": 19.05133,
    "desc": "Cheap option: Indian and Pakistani food and set menus at a very reasonable price. Buda side (district XI).",
    "hours": "Mo-Sa 10:30-20:00",
    "query": "Kashmiri Büfé, Budapest",
    "guide": true
  },
  {
    "id": 52,
    "name": "Karaván",
    "cat": "food",
    "lat": 47.49712,
    "lon": 19.06293,
    "outdoor": true,
    "desc": "Street-food court in the empty lot right beside Szimpla Kert. Quality vendors.",
    "hours": "Mo-Su 11:30-24:00",
    "query": "Karaván, Kazinczy utca 18, Budapest",
    "guide": true
  },
  {
    "id": 53,
    "name": "Balla Hús",
    "cat": "food",
    "lat": 47.49417,
    "lon": 19.05603,
    "desc": "Butcher shop since 1951. Roast sausage and blood sausage (hurka-kolbász) with pickles, mustard, bread and a cold beer. Locals do it standing, early on a Saturday.",
    "hours": "Mo-Fr 08:00-16:00",
    "query": "Balla Hús, Városház utca, Budapest",
    "guide": true
  },
  {
    "id": 54,
    "name": "Belvárosi Disznótoros",
    "cat": "food",
    "lat": 47.49152,
    "lon": 19.05777,
    "desc": "Newer sausage-and-roast eatery, an acceptable modern take on the old butcher-shop counters. Károlyi utca branch.",
    "hours": "Mo-Fr 11:00-18:00; Sa 11:00-17:00",
    "query": "Belvárosi Disznótoros, Károlyi utca 17, Budapest",
    "guide": true
  },
  {
    "id": 55,
    "name": "Mazel Tov",
    "cat": "food",
    "lat": 47.50023,
    "lon": 19.06562,
    "desc": "Part restaurant, part ruin bar, part Jewish cultural space. Expensive, but the food is excellent. Try the shakshuka.",
    "hours": "Mo-Su 12:00-24:00",
    "query": "Mazel Tov, Akácfa utca 47, Budapest",
    "guide": true
  },
  {
    "id": 56,
    "name": "Marxim",
    "cat": "bars",
    "lat": 47.5117,
    "lon": 19.02625,
    "desc": "Spoof communist-era theme pub near Széll Kálmán tér, outside the pricey Castle area. Try the filled flatbreads.",
    "hours": "Tu-Th 12:00-23:00; Fr,Sa 12:00-24:00",
    "query": "Marxim, Kisrókus utca 23, Budapest",
    "guide": true
  },
  {
    "id": 57,
    "name": "Búsuló Juhász",
    "cat": "food",
    "lat": 47.48535,
    "lon": 19.04021,
    "desc": "On Gellért Hill. Rather expensive, but the guide says the cuisine and view are second to none. Book a table.",
    "hours": "Tu-Su 12:00-23:00",
    "query": "Búsuló Juhász, Kelenhegyi út 58, Budapest",
    "guide": true
  },
  {
    "id": 58,
    "name": "Auguszt Cukrászda",
    "cat": "sweets",
    "lat": 47.49389,
    "lon": 19.05778,
    "desc": "Classic confectionery. Order a slice of Őrség zöld aranya: pumpkin-seed base, white chocolate mousse, raspberry. Pest branch.",
    "hours": "Tu-Sa 10:00-18:00",
    "query": "Auguszt Cukrászda, Kossuth Lajos utca 14, Budapest",
    "guide": true
  },
  {
    "id": 59,
    "name": "Daubner Cukrászda",
    "cat": "sweets",
    "lat": 47.52832,
    "lon": 19.03203,
    "desc": "Famous cake shop and the other place the guide names for Őrség zöld aranya. Out in Buda.",
    "hours": "We 12:00-19:00; Th-Su 09:00-19:00",
    "query": "Daubner Cukrászda, Szépvölgyi út 50, Budapest",
    "guide": true
  },
  {
    "id": 60,
    "name": "Doblo",
    "cat": "wine",
    "lat": 47.49808,
    "lon": 19.06087,
    "desc": "Wine bar. A bit on the expensive side.",
    "hours": "Mo-Fr 14:00-02:00; Sa 17:00-03:00; Su 17:00-01:00",
    "query": "Doblo Wine & Bar, Dob utca 20, Budapest",
    "guide": true
  },
  {
    "id": 61,
    "name": "Palack",
    "cat": "wine",
    "lat": 47.48317,
    "lon": 19.05343,
    "desc": "Elegant but not posh, reasonably priced. Great for friends or a date.",
    "hours": "Mo,Tu 12:00-23:00; We-Sa 12:00-24:00; Su 12:00-22:00",
    "query": "Palack, Szent Gellért tér 3, Budapest",
    "guide": true
  },
  {
    "id": 62,
    "name": "Kadarka",
    "cat": "wine",
    "lat": 47.50103,
    "lon": 19.06117,
    "approx": true,
    "desc": "Wine bar on Király utca.",
    "hours": "16:00-24:00",
    "query": "Kadarka bar, Király utca 42, Budapest",
    "guide": true
  },
  {
    "id": 63,
    "name": "Kandalló",
    "cat": "beer",
    "lat": 47.50156,
    "lon": 19.06589,
    "desc": "Craft beer pub with a community-favourite burger and nice staff. Prices aimed at western tourists.",
    "hours": "Mo-Th 16:00-24:00; Fr 16:00-02:00; Sa 12:00-02:00; Su 12:00-24:00",
    "query": "Kandalló Pub, Kertész utca 33, Budapest",
    "guide": true
  },
  {
    "id": 64,
    "name": "ZENTA",
    "cat": "beer",
    "lat": 47.48084,
    "lon": 19.05306,
    "desc": "Craft beer pub: stylish, clean, great kitchen, very reasonably priced beer. No service charge, so tip generously.",
    "query": "Zenta Kraft, Zenta utca 3, Budapest",
    "guide": true
  },
  {
    "id": 65,
    "name": "UNITY Taphouse",
    "cat": "beer",
    "lat": 47.50665,
    "lon": 19.07143,
    "desc": "Taproom of one of the best craft breweries in town. Cheap, friendly, excellent beer, great food.",
    "hours": "Tu-Th 16:00-22:00; Fr-Sa 15:00-23:00",
    "query": "Unity Brewing, Király utca 101, Budapest",
    "guide": true
  },
  {
    "id": 66,
    "name": "Hopaholic",
    "cat": "beer",
    "lat": 47.49989,
    "lon": 19.06571,
    "desc": "Fantastic craft-beer selection, competent staff, a real speakeasy.",
    "hours": "Mo-Th 16:00-00:00; Fr-Sa 16:00-02:00",
    "query": "Hopaholic, Akácfa utca 38, Budapest",
    "guide": true
  },
  {
    "id": 67,
    "name": "InVitro",
    "cat": "beer",
    "desc": "Just outside the Jewish district. Great place to talk, excellent mostly local beer selection.",
    "query": "InVitro bar, Budapest",
    "guide": true
  },
  {
    "id": 68,
    "name": "Wunder Sörművek",
    "cat": "beer",
    "lat": 47.50565,
    "lon": 19.05919,
    "desc": "Good beer, a wide whisky selection, metal in the background and regulars happy to chat. The toilet needs work.",
    "hours": "Mo-Sa 17:00-22:00",
    "query": "Wunder Sörművek, Zichy Jenő utca 41, Budapest",
    "guide": true
  },
  {
    "id": 69,
    "name": "BÉLA",
    "cat": "bars",
    "lat": 47.48036,
    "lon": 19.05144,
    "desc": "Bohemian bar-restaurant (\"Bar, Restaurant, Flat, Arboretum\"). Packed and loud in the evening. Get the dips, cheeses or cold cuts with sourdough.",
    "hours": "Mo 11:00-23:00; Tu-We 11:00-24:00; Th 11:00-01:00; Fr-Sa 11:00-02:00; Su 11:00-23:00",
    "query": "Béla bár étterem, Bartók Béla út 23, Budapest",
    "guide": true
  },
  {
    "id": 70,
    "name": "Nappali",
    "cat": "bars",
    "lat": 47.50121,
    "lon": 19.06082,
    "approx": true,
    "desc": "Neighbourhood bar with great whiskies.",
    "query": "Nappali, Vasvári Pál utca, Budapest",
    "guide": true
  },
  {
    "id": 71,
    "name": "Szatyor + Hadik",
    "cat": "bars",
    "lat": 47.47916,
    "lon": 19.05088,
    "desc": "Twin cafés with a young crowd. Hadik is more grown-up; Szatyor is the party side.",
    "hours": "Mo-Fr 12:00-01:00; Sa, Su 14:00-01:00",
    "query": "Szatyor Bár, Bartók Béla út 36, Budapest",
    "guide": true
  },
  {
    "id": 72,
    "name": "Kelet Kávézó",
    "cat": "coffee",
    "lat": 47.47979,
    "lon": 19.05097,
    "desc": "Wall-to-wall bookshelves: like having coffee in a library. Pick up any book.",
    "hours": "Mo-Fr 07:30-22:30; Sa-Su 09:00-22:30; PH 09:00-22:30",
    "query": "Kelet Kávézó, Bartók Béla út 29, Budapest",
    "guide": true
  },
  {
    "id": 73,
    "name": "Turbina",
    "cat": "clubs",
    "lat": 47.48883,
    "lon": 19.07332,
    "desc": "Part ruin bar, part concert venue with great gigs. A local favourite.",
    "hours": "Mo-Sa 12:00-24:00; Su 12:00-22:00",
    "query": "Turbina Kulturális Központ, Vajdahunyad utca 4, Budapest",
    "guide": true
  },
  {
    "id": 74,
    "name": "Doboz",
    "cat": "bars",
    "lat": 47.4978,
    "lon": 19.06675,
    "desc": "One of the guide's must-see ruin bars.",
    "hours": "Tu-Sa 20:00-06:00",
    "query": "Doboz, Klauzál utca 10, Budapest",
    "guide": true
  },
  {
    "id": 75,
    "name": "BlastBeatBar",
    "cat": "bars",
    "lat": 47.48457,
    "lon": 19.0611,
    "desc": "Dark and loud, a signature bar for metalheads (not a gig venue). A shot of Kevert costs 666 Ft.",
    "hours": "17:00-24:00",
    "query": "BlastBeat Bar, Czuczor utca 1, Budapest",
    "guide": true
  },
  {
    "id": 76,
    "name": "Mitzi",
    "cat": "brunch",
    "lat": 47.48301,
    "lon": 19.0527,
    "desc": "Community-favourite bohemian brunch place. Small menu, but everything on it is excellent.",
    "hours": "Su-We 09:00-23:00; Th-Sa 09:00-24:00",
    "query": "Mitzi, Bartók Béla út 1, Budapest",
    "guide": true
  },
  {
    "id": 77,
    "name": "Akvárium Klub",
    "cat": "clubs",
    "lat": 47.49867,
    "lon": 19.05416,
    "desc": "Mainstream club under Erzsébet tér.",
    "hours": "Mo,Tu 15:00-02:00, We,Th,Su 15:00-04:00; Fr,Sa 15:00-06:00",
    "query": "Akvárium Klub, Erzsébet tér 12, Budapest",
    "guide": true
  },
  {
    "id": 78,
    "name": "A38",
    "cat": "clubs",
    "lat": 47.47653,
    "lon": 19.06294,
    "desc": "Decommissioned Ukrainian barge turned concert venue, restaurant and bars. Worth it if there is a gig you like.",
    "query": "A38 Hajó, Budapest",
    "guide": true
  },
  {
    "id": 79,
    "name": "Budapest Jazz Club",
    "cat": "clubs",
    "lat": 47.51376,
    "lon": 19.04983,
    "desc": "Laid back, with free jam sessions and reasonably priced events.",
    "hours": "Tu 16:00-24:00; We-Fr 00:00-01:00,16:00-24:00; Sa 00:00-02:00,16:00-24:00; Su 00:00-02:00,14:00-24:00",
    "query": "Budapest Jazz Club, Hollán Ernő utca 7, Budapest",
    "guide": true
  },
  {
    "id": 80,
    "name": "House of Music",
    "cat": "culture",
    "lat": 47.51315,
    "lon": 19.08372,
    "desc": "Interactive music-history exhibition in Sou Fujimoto's translucent building in City Park. Buy tickets in advance; slots sell out.",
    "hours": "Tu-Su 10:00-18:00",
    "query": "Magyar Zene Háza, Budapest",
    "guide": true
  },
  {
    "id": 81,
    "name": "Museum of Ethnography",
    "cat": "culture",
    "lat": 47.51217,
    "lon": 19.08066,
    "desc": "New City Park museum: collections from around the world with an emphasis on rural Hungary, plus AR and interactive spaces.",
    "hours": "Tu,We,Fr 10:00-18:00; Th 10:00-22:00; Sa-Su 10:00-21:00",
    "query": "Néprajzi Múzeum, Dózsa György út 35, Budapest",
    "guide": true
  },
  {
    "id": 82,
    "name": "House of Terror",
    "cat": "culture",
    "lat": 47.5069,
    "lon": 19.06502,
    "desc": "Solemn museum of the Nazi and Soviet occupations. Get the audio guide. Expect 30–45 minutes of queueing at busy times.",
    "hours": "Tu-Su 10:00-18:00",
    "query": "Terror Háza Múzeum, Andrássy út 60, Budapest",
    "guide": true
  },
  {
    "id": 83,
    "name": "Parliament visitor centre",
    "cat": "culture",
    "lat": 47.50846,
    "lon": 19.04583,
    "desc": "If online tickets look sold out, turn up around opening time: you can usually buy on site.",
    "hours": "Mo-Su 08:00-16:00",
    "query": "Országház Látogatóközpont, Kossuth Lajos tér, Budapest",
    "guide": true
  },
  {
    "id": 84,
    "name": "Matthias Church",
    "cat": "culture",
    "lat": 47.50201,
    "lon": 19.03421,
    "desc": "Castle district landmark. Eat and drink outside the walls to dodge the tourist tax.",
    "hours": "Mo-Sa 09:00-17:00; Su 13:00-17:00",
    "query": "Mátyás-templom, Szentháromság tér, Budapest",
    "guide": true
  },
  {
    "id": 85,
    "name": "Fisherman's Bastion",
    "cat": "culture",
    "lat": 47.50231,
    "lon": 19.0347,
    "outdoor": true,
    "desc": "Nice viewpoint, but paying to enter only buys a few metres of height. You get the same photos free from the stairs.",
    "hours": "Mo-Su 09:00-23:00",
    "query": "Halászbástya, Budapest",
    "guide": true
  },
  {
    "id": 86,
    "name": "Citadella",
    "cat": "culture",
    "lat": 47.48699,
    "lon": 19.04627,
    "outdoor": true,
    "desc": "Newly reopened fortress on top of Gellért Hill. Walk up from opposite the Gellért baths; the Danube-side lookouts beat Fisherman's Bastion, for free.",
    "hours": "Mo-Su 08:00-22:00",
    "query": "Citadella, Budapest",
    "guide": true
  },
  {
    "id": 87,
    "name": "Philosopher's Garden",
    "cat": "culture",
    "lat": 47.48928,
    "lon": 19.03939,
    "outdoor": true,
    "desc": "Small statue garden on Gellért Hill. The guide says don't miss it.",
    "query": "Filozófusok kertje, Budapest",
    "guide": true
  },
  {
    "id": 88,
    "name": "Hospital in the Rock",
    "cat": "culture",
    "lat": 47.50079,
    "lon": 19.03142,
    "desc": "Wartime hospital and fallout shelter built into Castle Hill.",
    "hours": "10:00-19:00",
    "query": "Sziklakórház Atombunker Múzeum, Lovas út 4/C, Budapest",
    "guide": true
  },
  {
    "id": 89,
    "name": "Dohány Street Synagogue",
    "cat": "culture",
    "lat": 47.4961,
    "lon": 19.06087,
    "desc": "With the Basilica, the guide's pick for religious landmarks.",
    "hours": "Su-Th 10:00-16:00; Fr 10:00-14:00; Sa off",
    "query": "Dohány utcai zsinagóga, Budapest",
    "guide": true
  },
  {
    "id": 90,
    "name": "Várkert Bazár",
    "cat": "culture",
    "lat": 47.49467,
    "lon": 19.04394,
    "outdoor": true,
    "approx": true,
    "desc": "The Castle Garden Bazaar and its gardens below the castle.",
    "query": "Várkert Bazár, Budapest",
    "guide": true
  },
  {
    "id": 91,
    "name": "Millenáris Park",
    "cat": "culture",
    "lat": 47.51139,
    "lon": 19.02491,
    "outdoor": true,
    "desc": "Park complex near Széll Kálmán tér for a bit of peace away from the Castle crowds.",
    "hours": "Mo-Su 06:00-21:00",
    "query": "Millenáris park, Budapest",
    "guide": true
  },
  {
    "id": 92,
    "name": "Pinball Museum",
    "cat": "culture",
    "lat": 47.51465,
    "lon": 19.0544,
    "approx": true,
    "desc": "Pinball and arcade museum. \"Don't miss it if you're into that.\"",
    "hours": "We-Fr 16:00-24:00; Sa 14:00-24:00; Su 10:00-22:00",
    "query": "Flipper Múzeum, Radnóti Miklós utca 18, Budapest",
    "guide": true
  },
  {
    "id": 93,
    "name": "Pick Bistro & Deli",
    "cat": "shops",
    "lat": 47.50553,
    "lon": 19.04712,
    "desc": "Buy the original Pick winter salami here (about 6,000 Ft/kg; 380 g to 1,250 g, or 100/250 g trays). Next to Parliament, open from 7am on weekdays for breakfast and lunch.",
    "query": "Pick Bistro & Deli, Kossuth Lajos tér 9, Budapest",
    "guide": true
  },
  {
    "id": 94,
    "name": "Paprika Market",
    "cat": "shops",
    "desc": "A decent souvenir shop in the sea of overpriced junk on Váci utca.",
    "query": "Paprika Market, Váci utca, Budapest",
    "guide": true
  },
  {
    "id": 95,
    "name": "Magma",
    "cat": "shops",
    "lat": 47.49421,
    "lon": 19.05441,
    "desc": "Contemporary, affordable jewellery, ceramics and home decor by local designers.",
    "hours": "Mo-Fr 10:00-19:00; Sa 10:00-15:00",
    "query": "Magma, Petőfi Sándor utca 11, Budapest",
    "guide": true
  },
  {
    "id": 96,
    "name": "Paloma Artspace",
    "cat": "shops",
    "lat": 47.49411,
    "lon": 19.05771,
    "desc": "13 showrooms of young designers (clothes, bags, jewellery) in the 130-year-old Wagner House.",
    "hours": "Mo-Fr 11:00-19:00; Sa 11:00-15:00",
    "query": "Paloma Artspace, Kossuth Lajos utca 14, Budapest",
    "guide": true
  },
  {
    "id": 97,
    "name": "Tourinform",
    "cat": "shops",
    "lat": 47.49659,
    "lon": 19.05383,
    "approx": true,
    "desc": "Tourist office near Deák tér. Stock up on free city maps and printed guides.",
    "query": "Tourinform, Sütő utca 2, Budapest",
    "guide": true
  }
];
