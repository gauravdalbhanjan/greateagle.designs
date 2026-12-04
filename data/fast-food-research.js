/* Project data: The Ideal Fast Food Experience (contextual research, published as a magazine)
   SCAD, IDUS 711 Methods of Contextual Research. Team project, Jan to Apr 2023.
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js + assets/sketchbook-extra.js).

   PRIVACY: participants are only ever referred to by code (G1, G2, S1, R1). The working files
   (assets/fast-food-research/source/) are never linked or deployed. Quotes are lightly edited for spelling only.

   Magazine page text and alt text were transcribed from the page images (OCR draft, then proofread against the pages).
   `label` is the printed page range; spreads (PDF pages 2 to 27) are two printed pages wide. */
(function () {
  var BASE = "../assets/fast-food-research/";

  /* ── Magazine: 29 PDF pages. Page 1 is the cover, 2 to 27 are two-page spreads, 28 and 29 are single pages. ── */
  function pg(n, label, alt, text, credit) {
    var spread = n >= 2 && n <= 27;
    return { n: n, w: spread ? 2473 : 1236, h: 1600, tw: spread ? 371 : 185, th: 240, label: label, alt: alt, text: text, credit: credit || "" };
  }
  var PAGES = [
    pg(1, "cover",
      "Magazine cover on a yellow background: SCAD, March 2023 edition, the title The Ideal Fast Food Experience in red and black, the line Satisfy your cravings without sacrificing your values, and a burger, chicken nuggets and a sauce pot.",
      "SCAD, The University for Creative Careers. MARCH 2023 EDITION\n\n# The Ideal Fast Food Experience\n\nSatisfy your cravings, without sacrificing your values: The new era of fast food is here.\n\n# Crafting Satisfaction\n\nDiscover the art of crafting satisfaction in every bite with our comprehensive guide to the perfect fast food experience.\n\nDiscover the key elements of a perfect fast food experience, from the quality of the food to the speed and efficiency of service.\n\nFind out what customers really want when it comes to fast food, based on our comprehensive surveys and research.\n\nExplore the role of technology in enhancing the fast food experience, from online ordering to delivery services.enhancing the fast food experience, from online ordering to delivery services."),
    pg(2, "printed pp. 1\u20132",
      "Left page: Welcome, on a dark photo of a burger and chips, with the team and professor listed. Right page: the table of contents, from The Ideal Fast Food Experience on page 5 to Credits on page 53.",
      "# Welcome\n\nGreetings and welcome to our research on the ultimate fast food experience. We are a team of postgraduate students from the Savannah College of Arts and Design, currently enrolled in the Methods of Contextual Research course. This magazine represents the culmination of our exhaustive investigation into the key factors that constitute the perfect fast food experience.\n\nOur Team\nRuibing Jiang (MA in Service Design)\nSuswara Moola (MFA in Design Management)\nVishal Parmar (MA in Design of Sustainability)\nGaurav Dalbhanjan (MA in Industrial Design)\nAiman Ahmed (MFA Graphic Design and Visual Experience)\n\nOur Professor\nJeehoon Shin, Methods of Contextual Research (IDUS 711)\n\n# Table of Contents\n\nThe Ideal Fast Food Experience, 5\nOur Purpose, 6\nFramework, 7\nI feel satisfied, 9\nIt is\u2026 Pleasing, 11\nIt is\u2026 Delicious, 13\nIt is\u2026 Convenient, 15\nI want\u2026, 19\nI need\u2026, 25\nI desire\u2026, 31\nDesign Opportunities, 39\nConclusion, 51\nAcknowledgement, 52\nCredits, 53"),
    pg(3, "printed pp. 3\u20134",
      "A dark, full-spread photograph of people at a food counter, with a quotation about food and comfort in white.",
      "\"Food, like a loving touch or a glimpse of divine power, has that ability to comfort.\"\n\nNorman Kolpas",
      "Photo by Negative Space"),
    pg(4, "printed pp. 5\u20136",
      "Left page: a hand taking chips from a bowl beside pizza and Coca-Cola cans, with the heading The Ideal Fast Food Experience and an introduction. Right page: Our Purpose, on an orange background beside a young man eating chips with a fork.",
      "# The Ideal Fast Food Experience\n\nFast food is something that is ubiquitous in our daily lives. It's a quick and easy solution for busy individuals who don't have the time or energy to cook a meal from scratch. However, it's not just about getting food on the go anymore. People today are looking for an experience that is engaging, personalized, and aligned with their values. They want to have an enjoyable time, while also feeling like they're making a good choice for themselves and the environment. So, what could be the ideal experience of fast food? What are the factors that influence it, and how can we create something that meets the changing needs of modern customers? In this magazine, we want to explore these questions and present innovative solutions that deliver a fast-food experience like no other.\n\n# Our Purpose\n\nTo understand what makes for an ideal fast food experience, we conducted extensive research to gather insights from a diverse range of sources. We started by reviewing existing data on fast food, including news articles, opinion pieces, and academic studies. We also interviewed consumers to get their perspectives on what makes fast food enjoyable, satisfying, and healthy. We conducted surveys and cultural probes as well as sensory cues to collect data on customer preferences, behaviors, and attitudes towards fast food. Through this research, we discovered a wide range of factors that influence the fast food experience, including taste, convenience, value, healthfulness, social context, and environmental impact. By synthesizing these insights, we aim to provide a comprehensive and nuanced understanding of the fast food landscape and to identify opportunities for innovation and improvement."),
    pg(5, "printed pp. 7\u20138",
      "Left page: the heading Framework and two paragraphs. Right page: the framework wheel, an orange three-ring diagram with I feel Satisfied at the centre, the three It is aspects Pleasing, Delicious and Convenient around it, and an outer ring of I want, I need and I desire items.",
      "# Framework\n\nAt the heart of our exploration of the ideal experience of fast food lies a framework that we developed based on our research findings. This framework serves as a guide for fast food establishments to deliver a fast food experience that meets the changing needs of modern customers. It is based on the key factors that customers value when it comes to fast food, and it represents the core elements of the ideal fast food experience that fast food\n\nIn the heart of our framework is I feel satisfied, followed by the first outer circle mentioning the three aspects of fast food, i.e. that it should be pleasing, convenient and delicious. The second outer circle represents other key aspects of what customers want, need and desire.\n\nThe wheel: centre, I feel Satisfied. First ring, It is: Pleasing, Delicious, Convenient. Outer ring, I want: Friendly environment, Personalization, Good service, Nostalgia. I need: Efficiency, Cleanliness, Accessibility, Affordability. I desire: Quality of food, Nutrition, Variety, Consistency."),
    pg(6, "printed pp. 9\u201310",
      "A group of friends sharing pizza around a table, faded to white, with the heading I feel satisfied and a paragraph of text underneath.",
      "# I feel satisfied\n\nAt the heart of our framework for the ideal fast food experience is the feeling of satisfaction. We found through our research that customers are not just looking for a quick and convenient meal, but also for an experience that leaves them feeling fulfilled and content. Whether it's the taste and quality of the food, the convenience and speed of the service, the comfort and ambiance of the environment, or the affordability and value for money, customers want to feel satisfied in every aspect of their fast food experience. In this magazine, we'll explore how fast food brands can create a sense of satisfaction for their customers, by highlighting best practices and innovative solutions that enhance the overall experience. We'll also present examples of fast food brands that have successfully"),
    pg(7, "printed pp. 11\u201312",
      "A woman in red glasses biting a slice of pizza and pointing with her thumb, on a yellow background, with the heading It is Pleasing and a paragraph.",
      "# It is\u2026 Pleasing\n\nPeople appreciate the sensory appeal of fast food, which includes its appearance, smell, texture, and overall aesthetic. People are attracted to fast food that looks and smells appetizing, and that has a pleasant texture and mouthfeel. The environment in which the food is consumed also plays a role in the pleasingness of the experience, with factors such as lighting, cleanliness, and ambiance contributing to overall satisfaction."),
    pg(8, "printed pp. 13\u201314",
      "An overhead photo of burgers, chips, nuggets, sauces and cola on a red background, with the heading It is Delicious and a paragraph in a black box.",
      "# It is\u2026 Delicious\n\nThis aspect of the framework refers to the taste and flavor of the food itself. Fast food that is delicious is one that satisfies the customer's palate and leaves them feeling satisfied and fulfilled. This can include factors such as the quality of the ingredients, the seasoning and flavorings used, and the overall balance of flavors. A key component of deliciousness is also the ability to customize and personalize the food to meet individual preferences and dietary restrictions."),
    pg(9, "printed pp. 15\u201316",
      "A smiling man holding a burger and looking at a yellow phone, on a blue background, with the heading It is Convenient and a paragraph.",
      "# It is\u2026 Convenient\n\nThis element of the framework speaks to the importance of speed and efficiency in the fast food experience. Customers want their food to be readily available and easily accessible, whether through a drive-thru window, online ordering, or self-serve kiosks. The convenience factor also encompasses other aspects of the experience, such as the availability of parking, the ease of payment, and the speed of service."),
    pg(10, "printed pp. 17\u201318",
      "A full-page KFC Hot and Spicy advertisement: a piece of fried chicken forms the flame behind a red racing car on a drag strip. A small note says the magazine claims no ownership of the advertisement.",
      "KFC, Hot & Spicy.\n\nWe claim no ownership of this advertisement. It is printed only to illustrate and exemplify research.",
      "We claim no ownership of this advertisement. It is printed only to illustrate and exemplify research."),
    pg(11, "printed pp. 19\u201320",
      "Five friends taking a group selfie at a fast food table, darkened, with the heading I want and a short paragraph.",
      "# I want\u2026\n\nThis topic focuses on the customer's desires or aspirations for their fast food experience. It could include what they hope to get out of their meal, what types of food they crave, and what kind of atmosphere they want in a fast food restaurant."),
    pg(12, "printed pp. 21\u201322",
      "Left page: I want a Friendly Environment, above a smiling cashier handing over two trays. Right page: a top view of burgers, nuggets and chips in boxes, above I want Nostalgia.",
      "# I want\u2026 A Friendly Environment\n\nThis element of the fast food experience refers to the overall atmosphere and ambiance of the establishment. Customers value fast food establishments that are clean, well-lit, and inviting, with comfortable seating and a welcoming atmosphere. A friendly environment can also include elements such as music, art, or other forms of entertainment that make the experience more enjoyable and memorable. Fast food companies that invest in creating a friendly environment can attract more customers and create a loyal following of repeat customers.\n\n# I want\u2026 Nostalgia\n\nThis refers to the emotional connection that customers have with certain fast food brands or menu items from their childhood or past. Nostalgia can be a powerful driver of customer loyalty and can make people feel more connected to a brand. Fast food companies can tap into nostalgia by using retro branding, bringing back old menu items, or creating marketing campaigns that evoke a sense of nostalgia."),
    pg(13, "printed pp. 23\u201324",
      "Left page: a customer using a touchscreen ordering kiosk, above I want Personalization. Right page: I want Good Service, above a smiling delivery worker holding a red insulated bag.",
      "# I want\u2026 Personalization\n\nThis aspect of the fast food experience refers to the ability of customers to customize their orders to suit their individual preferences and dietary needs. Personalization can include options for choosing different toppings, sauces, and sides, as well as options for modifying the nutritional content of the meal. Fast food companies that offer a high degree of personalization can attract a broader range of customers and can create a more enjoyable and satisfying experience for each individual.\n\n# I want\u2026 Good Service\n\nThis element of the fast food experience is all about the customer's interactions with the staff and the level of service they receive. Good service can include friendly and efficient ordering processes, accurate order fulfillment, and prompt and courteous communication. Customers value fast food establishments that make them feel welcome and valued, and that go out of their way to ensure that their needs are met."),
    pg(14, "printed pp. 25\u201326",
      "Two women pointing at a menu board in a fast food restaurant, darkened, with the heading I need and a short paragraph.",
      "# I need\u2026\n\nThis topic focuses on the customer's practical needs when it comes to fast food. It could include things like affordability, convenience, cleanliness and accessibility. It is an important part of the customer's immediate expectations when they visit a fast food restaurant."),
    pg(15, "printed pp. 27\u201328",
      "Left page: a restaurant counter with menu screens and self-order points, above I need Accessibility. Right page: I need Efficiency, above a hand passing a paper bag into a car at a drive-thru window.",
      "# I need\u2026 Accessibility\n\nThis element of the fast food experience refers to the ability of customers to access the establishment and its menu items, regardless of their physical or cognitive abilities. Accessibility can include features such as wheelchair ramps, braille menus, and audio descriptions of menu items. By ensuring that their establishments and menus are accessible to a wide range of customers, fast food companies can demonstrate their commitment to inclusivity and diversity, and can attract a larger customer base.\n\n# I need\u2026 Efficiency\n\nThis element of the fast food experience refers to the speed and convenience of the ordering process, as well as the speed of service. Customers value fast food establishments that can provide their food quickly and efficiently, whether through the use of technology (such as self-serve kiosks or mobile ordering) or through streamlined and efficient staff processes. Efficient service is particularly important for customers who are on-the-go or who have limited time for their meals."),
    pg(16, "printed pp. 29\u201330",
      "Left page: I need Cleanliness, above a clean red-and-blue booth with stools. Right page: a customer paying at a service window, above I need Affordability.",
      "# I need\u2026 Cleanliness\n\nThis aspect of the fast food experience refers to the overall cleanliness and hygiene of the establishment, including the kitchen, dining areas, restrooms, and food preparation areas. Customers place a high value on cleanliness and hygiene, and are more likely to return to a fast food establishment that has a reputation for cleanliness and high standards of hygiene. This can also have implications for food safety, as a clean and hygienic environment is critical to preventing foodborne illness.\n\n# I need\u2026 Affordability\n\nThis aspect of the fast food experience refers to the price of menu items, and the perceived value for money that customers receive. Customers are more likely to visit fast food establishments that offer affordable and accessible options, particularly during times of economic uncertainty. Affordability can also include the availability of deals, promotions, and loyalty programs that make the fast food experience more accessible to customers on a budget. By offering affordable options, fast food companies can attract a larger and more diverse customer base, and can build customer loyalty over time."),
    pg(17, "printed pp. 31\u201332",
      "A cook lowering a basket of chicken pieces into a fryer, darkened, with the heading I desire and a short paragraph.",
      "# I desire\u2026\n\nThis topic focuses on the customer's emotional or experiential desires when it comes to fast food. It could include things like wanting to try new and exciting flavors, or wanting to have a memorable dining experience.This topic focuses on the customer's emotional or experiential desires when it comes to fast food. It could include things like wanting to try new and exciting flavors, or wanting to have a memorable dining experience."),
    pg(18, "printed pp. 33\u201334",
      "Left page: I desire Quality of Food, above a person holding up a bitten burger. Right page: a sandwich's ingredients floating above a plate, above I desire Nutrition.",
      "# I desire\u2026 Quality of Food\n\nThis aspect of the fast food experience refers to the overall quality and taste of the food served by a fast food establishment. Customers value high-quality ingredients, fresh and flavorful menu items, and food that is prepared with care and attention to detail. Quality can be achieved through sourcing high-quality ingredients, using fresh produce, and investing in kitchen equipment and staff training. By providing high-quality food, fast food companies can build customer loyalty and differentiate themselves from competitors.\n\n# I desire\u2026 Nutrition\n\nThis element of the fast food experience refers to the perceived healthfulness and nutritional value of menu items. Customers today are more health-conscious and are looking for fast food options that are lower in calories, fat, and sodium, and higher in fiber, protein, and vitamins. Fast food companies can respond to this trend by offering healthier options on their menus, including salads, grilled items, and plant-based proteins."),
    pg(19, "printed pp. 35\u201336",
      "Left page: a wooden tray of burgers, corn and potato wedges beside peppers, above I desire Variety. Right page: I desire Consistency, above a steel commercial kitchen.",
      "# I desire\u2026 Variety\n\nThis aspect of the fast food experience refers to the range of menu items offered by a fast food establishment. Customers value fast food companies that offer a diverse range of menu items, including vegetarian and vegan options, as well as seasonal and limited-time offerings. By providing a wide range of menu options, fast food companies can cater to a larger customer base and differentiate themselves from competitors.\n\n# I desire\u2026 Consistency\n\nThis element of the fast food experience refers to the ability of a fast food establishment to provide the same quality and taste of menu items consistently, across different locations and over time. Customers place a high value on consistency, and are more likely to return to a fast food establishment that provides the same level of quality and taste in their food. Consistency can be achieved through standardized recipes, training programs for staff, and regular quality control measures"),
    pg(20, "printed pp. 37\u201338",
      "A full-page advertisement: a burger shaped like an app icon on a pale grey background, captioned The new McDonald's app, with a note that the magazine claims no ownership of the advertisement.",
      "The new McDonald's app\n\nWe claim no ownership of this advertisement. It is printed only to illustrate and exemplify research.",
      "We claim no ownership of this advertisement. It is printed only to illustrate and exemplify research."),
    pg(21, "printed pp. 39\u201340",
      "A hand taking a slice from a pizza box beside a phone and laptop, faded to white, with the heading Design Opportunities and an introduction.",
      "# Design Opportunities\n\nThrough research and analysis, we have identified areas where fast food brands can improve their customer experience. Our design opportunities aim to provide innovative solutions that enhance the overall fast food experience for customers, from the moment they walk through the door to the moment they leave with their meal."),
    pg(22, "printed pp. 41\u201342",
      "Fruit and vegetables on a white wooden table around a dark panel headed Healthy Menu Options.",
      "# Healthy Menu Options\n\nBased on the research for the ideal experience of fast food, offering healthy menu options can be a potential design opportunity for fast food establishments. By introducing more low-calorie, low-fat, and plant-based options, fast food restaurants can appeal to health-conscious customers who prioritize nutritious food choices. They can also differentiate themselves from competitors and improve their brand image by promoting healthier options on their menus. Designing new menu items that feature fresh, whole foods, and ingredients that are sustainably sourced can help fast food establishments cater to customers who want to enjoy a quick meal without compromising their health."),
    pg(23, "printed pp. 43\u201344",
      "A hand holding a phone with a QR code toward a member check-in kiosk, with a panel headed Personalized Codes and a small inset of a barcode scan.",
      "# Personalized Codes\n\nAnother design opportunity for fast food establishments is the use of personalized codes. These codes could be unique to each customer, and customers can use them to place orders through a mobile app, kiosk, or online. By using personalized codes, fast food restaurants can streamline the ordering process, reduce wait times, and enhance the overall customer experience. The code can also be used to automatically authorize payment connected to your wallet in the app. Moreover, personalized codes can help fast food restaurants gather data on customers' preferences, past orders, and purchase history. This information can be used to create personalized offers, promotions, and recommendations for customers, thereby building customer loyalty."),
    pg(24, "printed pp. 45\u201346",
      "A render of a yellow mobile food kiosk van with an open serving hatch against a city skyline, with a panel headed Mobile Kiosks and three smaller views of the van.",
      "# Mobile Kiosks\n\nAnother design opportunity for fast food establishments is the use of mobile kiosks. These kiosks can be deployed in various locations, such as shopping malls, airports, and public spaces, to provide customers with convenient and easy access to fast food. Mobile kiosks can be equipped with touch screens that allow customers to place orders and pay using their mobile devices. By using mobile kiosks, fast food restaurants can expand their reach, increase their visibility, and provide customers with a seamless ordering experience.",
      "Render by Gaurav Dalbhanjan"),
    pg(25, "printed pp. 47\u201348",
      "A hand holding a phone that scans a QR menu code, with a pizza in the background and a panel headed Contactless Ordering.",
      "# Contactless Ordering\n\nWith the pandemic still affecting daily life, contactless ordering is becoming increasingly popular. Fast food establishments can design contactless ordering systems that allow customers to place orders and pay without having to touch shared surfaces or interact with staff members. This can be achieved through a QR code on the table, the use of mobile apps, self-service kiosks, or voice-activated ordering systems. Contactless ordering can provide customers with a safe and hygienic ordering experience, while also reducing wait times and improving efficiency for fast food establishments. By investing in contactless ordering systems, fast food restaurants can keep up with changing customer expectations and adapt to the new normal."),
    pg(26, "printed pp. 49\u201350",
      "A night photograph of a drive-thru restaurant with a lit sign, beside the quotation Fast food is like a shortcut to a good time, attributed to Jerry Seinfeld.",
      "\"Fast food is like a shortcut to a good time.\"\n\nJerry Seinfeld",
      "Photo by Mikechie Esparagoza"),
    pg(27, "printed pp. 51\u201352",
      "Left page: Conclusion, on a dark photo of a burger on a board. Right page: Acknowledgement, on a white page.",
      "# Conclusion\n\nAs we come to the end of our exploration of the ideal experience of fast food, we can see that there are many factors that contribute to a satisfying fast food experience. Our research has shown that customers value convenience, deliciousness, and pleasing experiences when it comes to fast food. They also desire consistency, variety, nutrition, and quality of food, while needing efficiency, cleanliness, accessibility, and affordability.\n\nOur design opportunities for fast food establishments include offering healthy menu options, personalized codes, mobile kiosks, and contactless ordering. These design opportunities can help fast food restaurants\n\n# Acknowledgement\n\nWe would like to express our sincere gratitude to all the participants who generously shared their emotions, opinions, insights, experiences, and perspectives with us. Without their invaluable contributions, this magazine would not have been possible.\n\nWe would also like to extend our heartfelt thanks to our professor, Jeehoon Shin, whose expertise and guidance have been instrumental in helping us to develop this publication.\n\nLastly, we would like to thank Lextant for providing us the framework and training in order to create this publication."),
    pg(28, "printed p. 53",
      "The credits page: image sources, the five team members, the professor and Lextant, in black text on white.",
      "# Credits\n\nImages\nPexels\nAdobe Stock\nVector Stock\n\nOur Team\nRuibing Jiang (MA in Service Design)\nSuswara Moola (MFA in Design Management)\nVishal Parmar (MA in Design of Sustainability)\nGaurav Dalbhanjan (MA in Industrial Design)\nAiman Ahmed (MFA Graphic Design and Visual Experience)\n\nOur Professor\nJeehoon Shin, Methods of Contextual Research (IDUS 711)\n\nLextant\nTools, guide and framework."),
    pg(29, "back cover",
      "The back cover: a close-up of orange chips with the SCAD logo and the names of the five team members underneath.",
      "SCAD, The University for Creative Careers.\n\nAiman Ahmed | Ruibing Jiang | Suswara Moola | Vishal Parmar | Gaurav Dalbhanjan")
  ];

  /* ── Affinity clusters: the nine greens, each with its themes and the pink findings behind it ── */
  var CL = {
    c1: { title: "Customisation, nutrition, more options",
      green: "I feel Fast Food should have personalized customizable nutritional and vegan options with hard drinks",
      tags: ["Want customization", "Want it to be nutritious", "Have more options"],
      pink: ["People want better customization options", "Inclusion of hard drinks and the government tax-break might help the revenue and sustainability of FFR", "Customers want more personalised, nutritional and vegan food options"] },
    c2: { title: "Friendly, cozy, clean, ambient music",
      green: "I feel the environment should be more friendly and comfortable",
      tags: ["Want friendly environment", "Want cozy environment", "Need cleanliness", "Prefer ambient music"],
      pink: ["Customers want a cozier, friendly and cleaner environment in fast food restaurants", "Customers do care and feel that the interior space in a fast food restaurant to be more comfortable and well lit", "Customers don't want loud noises and instead want soft music"] },
    c3: { title: "Food quality",
      green: "I feel like the quality of food is not good enough",
      tags: ["Need for better food quality"],
      pink: ["Customers feel quality of food is just barely up to their standard", "Customers feel quality of food isn't up to the standard and want the ingredients and preparation more transparent"] },
    c4: { title: "Variety, quality, consistency",
      green: "I feel as if the variety and quality of the menu, food and ingredients should be better",
      tags: ["Need variety in menu", "Want good quality of food", "Prefer consistency"],
      pink: ["Customers feel that the fast food restaurants should spread its reach and keep the stock up", "Customers want to have more region specific options in relation to their locality", "Customers feel misled by advertising and marketing of fast food companies"] },
    c5: { title: "Value for time and money",
      green: "I am expecting better value of money",
      tags: ["Value for their time and money"],
      pink: ["Customers acknowledge the fact that Covid was struck but they expect lower prices", "People want more promotions and better reasons for returning, they want their time and money to be valued"] },
    c6: { title: "In-person convenience, better service",
      green: "It is convenient when the orders are errorless",
      tags: ["It is convenient to go in-person", "Need better service"],
      pink: ["Customers do prefer going in person as they sometimes get their order wrong in delivery", "People prefer online ordering because they want to enjoy food at home"] },
    c7: { title: "Accessibility, facilities, accessible technology",
      green: "I feel the FFR should have better accessibility and facilities",
      tags: ["More accessible", "More facilities", "Need technological accessibility"],
      pink: ["Customers want more accessibility as well as parking in more fast food restaurants", "Customers are not satisfied with the existing facilities of fast food restaurants", "People want the kiosk to be more accessible"] },
    c8: { title: "Nostalgia",
      green: "I feel nostalgic eating fast food",
      tags: ["Feel nostalgic"],
      pink: ["People want consistent taste and to feel the nostalgia from eating their preferred fast food in the past"] },
    c9: { title: "Better service, faster process, more customisation",
      green: "I am tired of waiting too long for food",
      tags: ["Better service", "Faster process", "More customization"],
      pink: ["Speed of service is important for fast food restaurants", "Customers want kiosk at drive-thru and have more customization options so they don't have to wait longer"] }
  };

  window.CASE_STUDY = {
    __file: "fast-food-research.js",
    layout: "sketchbook",
    name: "The Ideal Fast Food Experience",
    logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
    back: { label: "All work", href: "../index.html#work" },

    sheets: [

      /* ── SHEET 01 · Title block ─────────────────────────────────────── */
      {
        type: "titleBlock",
        nav: "Title block",
        label: "Title block",
        headline: "The Ideal Fast Food Experience.",
        sub: "Why do people choose fast food over cooking, and what would make it feel right? A contextual research study, published as a magazine.",
        labels: { role: "Team", team: "Role", tools: "Status" },
        stamp: "tools",
        cells: {
          project: "The Ideal Fast Food Experience",
          client: "SCAD \u00B7 IDUS 711 Methods of Contextual Research",
          role: "Team of 5",
          dates: "Jan \u2013 Apr 2023",
          tools: "COMPLETED",
          team: "Research (observation, interviews, cultural probes), the framework, editorial layout and writing."
        },
        blocks: [
          {
            type: "funnel", label: "From one hour of observation to one magazine",
            stages: [
              { value: "1 hour", label: "of observation" },
              { value: "4", label: "interviews" },
              { value: "117", label: "questions" },
              { value: "3", label: "more tools: cultural probe kit, sensory cue kit, surveys" },
              { value: "1", label: "framework" },
              { value: "1", label: "magazine" }
            ]
          },
          {
            type: "figures", wide: true,
            items: [
              { id: "1", title: "The magazine cover, March 2023 edition", maxw: 420,
                img: { src: BASE + "pages/p01.webp", alt: PAGES[0].alt, w: 1236, h: 1600 } }
            ]
          }
        ]
      },

      /* ── SHEET 02 · The question ────────────────────────────────────── */
      {
        nav: "The question",
        label: "The question",
        heading: "What would an ideal fast food experience feel like?",
        text: "What would an ideal fast food experience feel like, and why do people choose it over cooking?",
        blocks: [
          { type: "fieldNote", text: "I rely on fast food because I can't cook daily.", cite: "Sensory cue kit, G1" }
        ]
      },

      /* ── SHEET 03 · Methods ─────────────────────────────────────────── */
      {
        nav: "Methods",
        label: "Methods",
        heading: "Five ways of asking.",
        text: "We watched, asked, handed out a kit, collected feelings and sent surveys. Each method answered a different part of the question.",
        blocks: [
          {
            type: "methods", title: "Watching and asking",
            items: [
              { tag: "Method 01", title: "Observation", body: "McDonald's, Montgomery St, Savannah, GA. **7:10 to 8:10 PM**, one hour." },
              { tag: "Method 02", title: "Interviews", body: "**4 participants** (G1, G2, S1, R1) and **117 questions**. Each answer was rated low, medium or high." }
            ]
          },
          {
            type: "probeKit", wide: true, id: "3.1", title: "The cultural probe kit, laid out", maxw: 760,
            img: { src: BASE + "probes/kit.webp", alt: "The cultural probe kit laid out on a brown board: a notepad and pen, a Guide card, a Journey map envelope, a Weekly Schedule, a phone for taking photos, a chocolate bar and SCAD stickers.", w: 1300, h: 690 },
            parts: [
              { x: 49.8, y: 20.3, dir: "n", len: 36, name: "Guide", purpose: "ten prompts to work through, one at a time." },
              { x: 52.2, y: 55.7, dir: "e", len: 70, name: "Journey map", purpose: "note down the entire experience, then pick out pain points and improvements." },
              { x: 24.8, y: 78.3, dir: "s", len: 30, name: "Weekly schedule", purpose: "tick the meals of the week when you ate or visited fast food." },
              { x: 13.9, y: 35.7, dir: "w", len: 30, name: "Record book", purpose: "observations, how you feel after eating, problems you faced and sketches of what you would change." },
              { x: 70.0, y: 82.8, dir: "s", len: 24, name: "Photos", purpose: "pictures from your phone: yourself, interesting facts or any area of problem." },
              { x: 83.9, y: 23.0, dir: "ne", len: 30, name: "Gifts", purpose: "a pen, chocolate and SCAD stickers or badges." }
            ],
            promptsTitle: "Guide: the ten prompts",
            prompts: [
              "Your favourite fast food restaurant",
              "Imagine a fast food restaurant that is liked by customers",
              "Your fast food experience in a week",
              "Your modified fast food meal",
              "Comparison of three random fast food restaurants",
              "Unforgettable stories of fast food experiences",
              "Draw your ideal fast food restaurant",
              "A letter to the CEO of a fast food restaurant",
              "Hope list for fast food restaurants",
              "A new menu item"
            ]
          },
          {
            type: "methods", title: "Feelings and a wider group",
            items: [
              { tag: "Method 04", title: "Sensory cue kit", body: "Participants **picked images and words**, then explained why they chose them." },
              { tag: "Method 05", title: "Surveys", body: "Including the powerful questions, sent to **a wider group** of people." }
            ]
          }
        ]
      },

      /* ── SHEET 04 · What we saw and heard ───────────────────────────── */
      {
        nav: "Seen and heard",
        label: "What we saw and heard",
        heading: "What we saw, and what people said.",
        text: "One hour at a fast food restaurant, and four interviews.",
        blocks: [
          {
            type: "findings", title: "Observation",
            items: [
              { title: "8 of 10 ordered at the kiosk.", body: "" },
              { title: "About 10 min for dine-in, and no seating for people waiting.", body: "" },
              { title: "Staff struggled to hear drive-thru orders.", body: "" },
              { title: "Cushionless chairs, seemingly built to \u201Ceat and leave\u201D.", body: "Older customers struggled to sit together." },
              { title: "Charging ports, but seating that doesn't support working.", body: "" },
              { title: "A person with a disability struggled with the door and the ramp.", body: "" }
            ]
          },
          {
            type: "quoteGroups", note: "Quotes lightly edited for spelling.",
            groups: [
              { title: "Interviews", items: [
                { text: "I don't have to think what to cook.", code: "G1" },
                { text: "There is not any humanization or some wow factor.", code: "G1" },
                { text: "Colours that pop out, like yellow and red, are visible from far.", code: "G1" },
                { text: "Fast food is about speed.", code: "S1" },
                { text: "I value time and I like to be efficient.", code: "R1" }
              ] }
            ]
          }
        ]
      },

      /* ── SHEET 05 · Greens ──────────────────────────────────────────── */
      {
        nav: "Greens",
        label: "Greens",
        heading: "Nine greens, and the notes behind them.",
        text: "Each green note is an \u201CI feel\u2026\u201D statement from the affinity wall. The pink notes under it are the findings it gathers.",
        blocks: [
          {
            type: "figures", wide: true,
            items: [
              { id: "5.1", title: "The nine greens, as they sat on the wall", maxw: 760,
                img: { src: BASE + "framework/g02.webp", alt: "Nine green sticky notes on a black board, each an I feel statement: personalised options, a friendlier environment, food quality, menu variety, errorless orders, long waits, accessibility and facilities, value for money and nostalgia.", w: 1600, h: 900 } }
            ]
          },
          { type: "clusters", wide: true, items: CL, order: ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c9", "c8"], note: "Notes lightly edited for spelling." }
        ]
      },

      /* ── SHEET 06 · The framework (signature: FrameworkWheel) ───────── */
      {
        nav: "Framework",
        label: "The framework",
        heading: "What people want, need and desire.",
        text: "Wants, needs and desires add up to what the experience is, and whether people leave satisfied.",
        blocks: [
          {
            type: "frameworkWheel", wide: true, id: "6.1",
            label: "Framework wheel: I want, I desire and I need around It is, around I feel satisfied",
            caption: "The framework wheel. Tap or focus a segment to see the greens behind it.",
            groups: { want: "I want", desire: "I desire", need: "I need" },
            center: { label: "I feel satisfied", text: "Wants, needs and desires add up to what the experience is, and whether people leave satisfied." },
            how: [
              "**Outer ring:** what people **want**, **desire** and **need**.",
              "**Middle ring:** what the experience **is**.",
              "**Centre:** how they feel when it adds up: **satisfied**."
            ],
            clusters: CL,
            outer: [
              { id: "variety", group: "want", kicker: "I want \u00B7 outer ring", label: "variety", text: "I want variety and diversity in the menu options so there is something for everyone, as well as more healthy options.", clusters: ["c1", "c4"] },
              { id: "quality", group: "want", kicker: "I want \u00B7 outer ring", label: "quality of food", text: "I want good quality and sufficient quantity of food with fresh ingredients.", clusters: ["c3", "c4"] },
              { id: "service", group: "want", kicker: "I want \u00B7 outer ring", label: "good service", text: "I want good customer service, I want the staff to go the distance to make sure my experience is enjoyable.", clusters: ["c6", "c9"] },
              { id: "friendly", group: "desire", kicker: "I desire \u00B7 outer ring", label: "friendly environment", text: "I desire a comfortable and friendly environment. It should feel inviting and welcoming in its atmosphere and a friendly staff so I can feel at home.", clusters: ["c2"] },
              { id: "nutrition", group: "desire", kicker: "I desire \u00B7 outer ring", label: "nutrition", text: "I desire nutritious food options such as salads or healthier food options on the menu.", clusters: ["c1"] },
              { id: "customization", group: "desire", kicker: "I desire \u00B7 outer ring", label: "customization", text: "I desire customization of my order and food choices to fit my specific preferences.", clusters: ["c1", "c9"] },
              { id: "consistency", group: "need", kicker: "I need \u00B7 outer ring", label: "consistency", text: "I need consistency in my experience to enjoy great quality food every time no matter where I might be.", clusters: ["c4", "c8"] },
              { id: "accessibility", group: "need", kicker: "I need \u00B7 outer ring", label: "accessibility", text: "I need accessibility and ample parking, and easy ways to enter, exit and navigate through the building.", clusters: ["c7"] },
              { id: "cleanliness", group: "need", kicker: "I need \u00B7 outer ring", label: "cleanliness", text: "I need cleanliness and good hygiene practice where I sit and eat in order to enjoy my experience.", clusters: ["c2"] }
            ],
            inner: [
              { id: "convenient", kicker: "It is \u00B7 middle ring", label: "convenient", text: "It is convenient when the drive-thru and kiosk service at this fast food restaurant is making my busy day a lot easier.", clusters: ["c6", "c9"] },
              { id: "delicious", kicker: "It is \u00B7 middle ring", label: "delicious", text: "It is delicious food that is making me feel satisfied and excited to eat.", clusters: ["c3", "c4"] },
              { id: "nostalgic", kicker: "It is \u00B7 middle ring", label: "nostalgic", text: "It is nostalgic when I visit a fast food restaurant and the food tastes just like it did when I was a kid.", clusters: ["c8"] },
              { id: "affordable", kicker: "It is \u00B7 middle ring", label: "affordable", text: "It is affordable so I can enjoy a delicious meal without breaking the bank.", clusters: ["c5"] },
              { id: "comfortable", kicker: "It is \u00B7 middle ring", label: "comfortable", text: "It is comfortable to have good seating and ambiance in this fast food restaurant that makes me feel relaxed and satisfied.", clusters: ["c2"] }
            ]
          },
          {
            type: "figures", wide: true,
            items: [
              { id: "6.2", title: "Five framework prototypes, before the final wheel", maxw: 760,
                img: { src: BASE + "framework/g12.webp", alt: "Five early framework prototypes as circular and pentagon diagrams: Nostalgic, Grateful, Hungry, Satisfied and Relaxed, each with rings of wants and feelings.", w: 1600, h: 900 } }
            ]
          }
        ]
      },

      /* ── SHEET 07 · The magazine ────────────────────────────────────── */
      {
        nav: "The magazine",
        label: "The magazine",
        heading: "We published the findings as a magazine.",
        text: "We published the findings as a 29-page magazine. Read it here.",
        blocks: [
          {
            type: "magazine", wide: true,
            label: "The Ideal Fast Food Experience, the magazine, 29 pages",
            storageKey: "fast-food-research",
            pageBase: BASE + "pages/", thumbBase: BASE + "pages/",
            pdf: BASE + "fast-food-magazine.pdf",
            pages: PAGES,
            credits: [
              "Photo by Negative Space (printed p. 3)",
              "Render by Gaurav Dalbhanjan (printed p. 45)",
              "Photo by Mikechie Esparagoza (printed p. 49)",
              "Advertisements on printed pp. 17 and 37: \u201CWe claim no ownership of this advertisement. It is printed only to illustrate and exemplify research.\u201D",
              "Images: Pexels, Adobe Stock, Vector Stock (printed p. 53)"
            ]
          },
          { type: "foot", lines: ["Pages 2 to 27 of the PDF are two-page spreads, so the printed magazine runs to 53 pages."] }
        ]
      },

      /* ── SHEET 08 · Where it led ────────────────────────────────────── */
      {
        nav: "Where it led",
        label: "Where it led",
        heading: "Where it led.",
        text: "This research became the foundation for SousChef: the brand values and the app.",
        blocks: [
          {
            type: "reflection",
            principle: "Studying the habit a product has to replace told me more than studying the product would have. People don't need more recipes; they need the ease of fast food, with the care it leaves out.",
            actions: [
              { label: "The brand", href: "souschef-brand.html", arrow: "\u2192" },
              { label: "SousChef Lite", href: "sous-chef-device.html", arrow: "\u2192" }
            ],
            nextSheet: { label: "SousChef brand and mark", href: "souschef-brand.html" }
          }
        ]
      }
    ]
  };
})();
