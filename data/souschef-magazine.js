/* Magazine pages for the SousChef product-line case study (data/souschef-brand.js).
   The published 2023 study "The Ideal Fast Food Experience" as ONE BOOK PAGE at a time.

   Page model: index 0 is the cover; indexes 1 to 53 are the printed pages (index === printed page number);
   index 54 is the back cover. The 2023 PDF had 26 two-page spreads, each cropped here into a left and a right page
   (assets/fast-food-research/pages/pXXa.webp and pXXb.webp). Printed pages 41 to 48 were replaced in 2026 and are flagged `added`.
   Where a photo or a heading ran across the fold of a spread, the right-hand page says so, because the split cuts it in two.

   PRIVACY: this file holds only the magazine's own published text. No participant is named.
   Alt text and `text` were transcribed from the page images, then proofread against them. */
(function () {
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var P = [];
  /* i: book index. alt: what is on the page. text: "# Heading" lines and paragraphs, split on a blank line. */
  function add(i, label, alt, text, extra) {
    var img, th;
    if (i === 0) { img = "p01"; th = "t01"; }
    else if (i === 53) { img = "p28"; th = "t28"; }
    else if (i === 54) { img = "p29"; th = "t29"; }
    else { var spread = 2 + Math.floor((i - 1) / 2), side = (i % 2 === 1) ? "a" : "b"; img = "p" + pad(spread) + side; th = "t" + pad(spread) + side; }
    var o = { i: i, n: (i >= 1 && i <= 54) ? i : 0, img: img, th: th, label: label, alt: alt, text: text, credit: "", added: false };
    if (extra) for (var k in extra) o[k] = extra[k];
    P[i] = o;
  }
  var CONT = function (pg) { return "The photograph and text continue from page " + pg + "."; };

  add(0, "cover",
    "Magazine cover on a yellow background: SCAD, March 2023 edition, the title The Ideal Fast Food Experience in red and black, the line Satisfy your cravings without sacrificing your values, and a burger, chicken nuggets and a sauce pot.",
    "SCAD, The University for Creative Careers. MARCH 2023 EDITION\n\n# The Ideal Fast Food Experience\n\nSatisfy your cravings, without sacrificing your values: The new era of fast food is here.\n\n# Crafting Satisfaction\n\nDiscover the art of crafting satisfaction in every bite with our comprehensive guide to the perfect fast food experience.\n\nDiscover the key elements of a perfect fast food experience, from the quality of the food to the speed and efficiency of service.\n\nFind out what customers really want when it comes to fast food, based on our comprehensive surveys and research.\n\nExplore the role of technology in enhancing the fast food experience, from online ordering to delivery services.enhancing the fast food experience, from online ordering to delivery services.");
  add(1, "printed p. 1",
    "A dark photo of a burger and chips, with the heading Welcome, a welcome paragraph, and the team and the professor listed.",
    "# Welcome\n\nGreetings and welcome to our research on the ultimate fast food experience. We are a team of postgraduate students from the Savannah College of Arts and Design, currently enrolled in the Methods of Contextual Research course. This magazine represents the culmination of our exhaustive investigation into the key factors that constitute the perfect fast food experience.\n\nOur Team\nRuibing Jiang (MA in Service Design)\nSuswara Moola (MFA in Design Management)\nVishal Parmar (MA in Design of Sustainability)\nGaurav Dalbhanjan (MA in Industrial Design)\nAiman Ahmed (MFA Graphic Design and Visual Experience)\n\nOur Professor\nJeehoon Shin, Methods of Contextual Research (IDUS 711)");
  add(2, "printed p. 2",
    "The table of contents, from The Ideal Fast Food Experience on page 5 to Credits on page 53.",
    "# Table of Contents\n\nThe Ideal Fast Food Experience, 5\nOur Purpose, 6\nFramework, 7\nI feel satisfied, 9\nIt is\u2026 Pleasing, 11\nIt is\u2026 Delicious, 13\nIt is\u2026 Convenient, 15\nI want\u2026, 19\nI need\u2026, 25\nI desire\u2026, 31\nDesign Opportunities, 39\nConclusion, 51\nAcknowledgement, 52\nCredits, 53");
  add(3, "printed p. 3",
    "The left half of a dark, full-spread photograph of people at a food counter, with a quotation about food and comfort in white. The quotation runs across the fold onto the next page.",
    "\"Food, like a loving touch or a glimpse of divine power, has that ability to comfort.\"\n\nNorman Kolpas", { credit: "Photo by Negative Space" });
  add(4, "printed p. 4",
    "The right half of the dark photograph, with the end of the quotation and the magazine's running header.",
    CONT(3));
  add(5, "printed p. 5",
    "A hand taking chips from a bowl beside pizza and Coca-Cola cans, with the heading The Ideal Fast Food Experience and an introduction.",
    "# The Ideal Fast Food Experience\n\nFast food is something that is ubiquitous in our daily lives. It's a quick and easy solution for busy individuals who don't have the time or energy to cook a meal from scratch. However, it's not just about getting food on the go anymore. People today are looking for an experience that is engaging, personalized, and aligned with their values. They want to have an enjoyable time, while also feeling like they're making a good choice for themselves and the environment. So, what could be the ideal experience of fast food? What are the factors that influence it, and how can we create something that meets the changing needs of modern customers? In this magazine, we want to explore these questions and present innovative solutions that deliver a fast-food experience like no other.");
  add(6, "printed p. 6",
    "Our Purpose, on an orange background beside a young man eating chips with a fork.",
    "# Our Purpose\n\nTo understand what makes for an ideal fast food experience, we conducted extensive research to gather insights from a diverse range of sources. We started by reviewing existing data on fast food, including news articles, opinion pieces, and academic studies. We also interviewed consumers to get their perspectives on what makes fast food enjoyable, satisfying, and healthy. We conducted surveys and cultural probes as well as sensory cues to collect data on customer preferences, behaviors, and attitudes towards fast food. Through this research, we discovered a wide range of factors that influence the fast food experience, including taste, convenience, value, healthfulness, social context, and environmental impact. By synthesizing these insights, we aim to provide a comprehensive and nuanced understanding of the fast food landscape and to identify opportunities for innovation and improvement.");
  add(7, "printed p. 7",
    "The heading Framework and two paragraphs on a white page.",
    "# Framework\n\nAt the heart of our exploration of the ideal experience of fast food lies a framework that we developed based on our research findings. This framework serves as a guide for fast food establishments to deliver a fast food experience that meets the changing needs of modern customers. It is based on the key factors that customers value when it comes to fast food, and it represents the core elements of the ideal fast food experience that fast food\n\nIn the heart of our framework is I feel satisfied, followed by the first outer circle mentioning the three aspects of fast food, i.e. that it should be pleasing, convenient and delicious. The second outer circle represents other key aspects of what customers want, need and desire.");
  add(8, "printed p. 8",
    "The framework wheel, an orange three-ring diagram with I feel Satisfied at the centre, the three It is aspects Pleasing, Delicious and Convenient around it, and an outer ring of I want, I need and I desire items.",
    "The wheel. Centre: I feel Satisfied. First ring, It is: Pleasing, Delicious, Convenient. Outer ring, I want: Friendly environment, Personalization, Good service, Nostalgia. I need: Efficiency, Cleanliness, Accessibility, Affordability. I desire: Quality of food, Nutrition, Variety, Consistency.");
  add(9, "printed p. 9",
    "The left half of a photograph of friends sharing pizza around a table, faded to white, with the heading I feel satisfied running across the fold and a paragraph of text underneath.",
    "# I feel satisfied\n\nAt the heart of our framework for the ideal fast food experience is the feeling of satisfaction. We found through our research that customers are not just looking for a quick and convenient meal, but also for an experience that leaves them feeling fulfilled and content. Whether it's the taste and quality of the food, the convenience and speed of the service, the comfort and ambiance of the environment, or the affordability and value for money, customers want to feel satisfied in every aspect of their fast food experience. In this magazine, we'll explore how fast food brands can create a sense of satisfaction for their customers, by highlighting best practices and innovative solutions that enhance the overall experience. We'll also present examples of fast food brands that have successfully");
  add(10, "printed p. 10",
    "The right half of the photograph of friends, with the end of the heading I feel satisfied and the end of the paragraph.",
    CONT(9));
  add(11, "printed p. 11",
    "A woman in red glasses biting a slice of pizza and pointing with her thumb, on a yellow background, with the start of the heading It is\u2026 Pleasing.",
    "# It is\u2026\n\nThe heading continues on page 12.");
  add(12, "printed p. 12",
    "The end of the heading It is\u2026 Pleasing, on yellow, with a paragraph in a white box.",
    "# It is\u2026 Pleasing\n\nPeople appreciate the sensory appeal of fast food, which includes its appearance, smell, texture, and overall aesthetic. People are attracted to fast food that looks and smells appetizing, and that has a pleasant texture and mouthfeel. The environment in which the food is consumed also plays a role in the pleasingness of the experience, with factors such as lighting, cleanliness, and ambiance contributing to overall satisfaction.");
  add(13, "printed p. 13",
    "An overhead photo of burgers, chips, nuggets, sauces and cola on a red background.",
    "A photograph of burgers, chips, nuggets, sauces and cola. The text for this spread is on page 14.");
  add(14, "printed p. 14",
    "A red page with the heading It is\u2026 Delicious and a paragraph in a black box.",
    "# It is\u2026 Delicious\n\nThis aspect of the framework refers to the taste and flavor of the food itself. Fast food that is delicious is one that satisfies the customer's palate and leaves them feeling satisfied and fulfilled. This can include factors such as the quality of the ingredients, the seasoning and flavorings used, and the overall balance of flavors. A key component of deliciousness is also the ability to customize and personalize the food to meet individual preferences and dietary restrictions.");
  add(15, "printed p. 15",
    "A smiling man holding a burger and looking at a yellow phone, on a blue background.",
    "A photograph of a man holding a burger and a phone. The heading and text are on page 16.");
  add(16, "printed p. 16",
    "The heading It is\u2026 Convenient on the blue background, with a paragraph in a white box.",
    "# It is\u2026 Convenient\n\nThis element of the framework speaks to the importance of speed and efficiency in the fast food experience. Customers want their food to be readily available and easily accessible, whether through a drive-thru window, online ordering, or self-serve kiosks. The convenience factor also encompasses other aspects of the experience, such as the availability of parking, the ease of payment, and the speed of service.");
  add(17, "printed p. 17",
    "The left half of a full-page KFC Hot and Spicy advertisement: a piece of fried chicken forming the flame behind a racing car. A small note says the magazine claims no ownership of the advertisement.",
    "KFC, Hot & Spicy.\n\nWe claim no ownership of this advertisement. It is printed only to illustrate and exemplify research.", { credit: "We claim no ownership of this advertisement. It is printed only to illustrate and exemplify research." });
  add(18, "printed p. 18",
    "The right half of the advertisement: a red racing car on a drag strip, with the KFC Hot and Spicy logo at the bottom right.",
    CONT(17));
  add(19, "printed p. 19",
    "The left half of a darkened photo of five friends taking a group selfie at a fast food table, with the heading I want and a short paragraph.",
    "# I want\u2026\n\nThis topic focuses on the customer's desires or aspirations for their fast food experience. It could include what they hope to get out of their meal, what types of food they crave, and what kind of atmosphere they want in a fast food restaurant.");
  add(20, "printed p. 20",
    "The right half of the darkened group selfie, with the end of the paragraph.",
    CONT(19));
  add(21, "printed p. 21",
    "I want a Friendly Environment, above a smiling cashier handing over two trays.",
    "# I want\u2026 A Friendly Environment\n\nThis element of the fast food experience refers to the overall atmosphere and ambiance of the establishment. Customers value fast food establishments that are clean, well-lit, and inviting, with comfortable seating and a welcoming atmosphere. A friendly environment can also include elements such as music, art, or other forms of entertainment that make the experience more enjoyable and memorable. Fast food companies that invest in creating a friendly environment can attract more customers and create a loyal following of repeat customers.");
  add(22, "printed p. 22",
    "A top view of burgers, nuggets and chips in boxes, above I want Nostalgia.",
    "# I want\u2026 Nostalgia\n\nThis refers to the emotional connection that customers have with certain fast food brands or menu items from their childhood or past. Nostalgia can be a powerful driver of customer loyalty and can make people feel more connected to a brand. Fast food companies can tap into nostalgia by using retro branding, bringing back old menu items, or creating marketing campaigns that evoke a sense of nostalgia.");
  add(23, "printed p. 23",
    "A customer using a touchscreen ordering kiosk, above I want Personalization.",
    "# I want\u2026 Personalization\n\nThis aspect of the fast food experience refers to the ability of customers to customize their orders to suit their individual preferences and dietary needs. Personalization can include options for choosing different toppings, sauces, and sides, as well as options for modifying the nutritional content of the meal. Fast food companies that offer a high degree of personalization can attract a broader range of customers and can create a more enjoyable and satisfying experience for each individual.");
  add(24, "printed p. 24",
    "I want Good Service, above a smiling delivery worker holding a red insulated bag.",
    "# I want\u2026 Good Service\n\nThis element of the fast food experience is all about the customer's interactions with the staff and the level of service they receive. Good service can include friendly and efficient ordering processes, accurate order fulfillment, and prompt and courteous communication. Customers value fast food establishments that make them feel welcome and valued, and that go out of their way to ensure that their needs are met.");
  add(25, "printed p. 25",
    "The left half of a darkened photo of two women pointing at a menu board in a fast food restaurant, with the heading I need and a short paragraph.",
    "# I need\u2026\n\nThis topic focuses on the customer's practical needs when it comes to fast food. It could include things like affordability, convenience, cleanliness and accessibility. It is an important part of the customer's immediate expectations when they visit a fast food restaurant.");
  add(26, "printed p. 26",
    "The right half of the darkened menu-board photo, with the end of the paragraph.",
    CONT(25));
  add(27, "printed p. 27",
    "A restaurant counter with menu screens and self-order points, above I need Accessibility.",
    "# I need\u2026 Accessibility\n\nThis element of the fast food experience refers to the ability of customers to access the establishment and its menu items, regardless of their physical or cognitive abilities. Accessibility can include features such as wheelchair ramps, braille menus, and audio descriptions of menu items. By ensuring that their establishments and menus are accessible to a wide range of customers, fast food companies can demonstrate their commitment to inclusivity and diversity, and can attract a larger customer base.");
  add(28, "printed p. 28",
    "I need Efficiency, above a hand passing a paper bag into a car at a drive-thru window.",
    "# I need\u2026 Efficiency\n\nThis element of the fast food experience refers to the speed and convenience of the ordering process, as well as the speed of service. Customers value fast food establishments that can provide their food quickly and efficiently, whether through the use of technology (such as self-serve kiosks or mobile ordering) or through streamlined and efficient staff processes. Efficient service is particularly important for customers who are on-the-go or who have limited time for their meals.");
  add(29, "printed p. 29",
    "I need Cleanliness, above a clean red-and-blue booth with stools.",
    "# I need\u2026 Cleanliness\n\nThis aspect of the fast food experience refers to the overall cleanliness and hygiene of the establishment, including the kitchen, dining areas, restrooms, and food preparation areas. Customers place a high value on cleanliness and hygiene, and are more likely to return to a fast food establishment that has a reputation for cleanliness and high standards of hygiene. This can also have implications for food safety, as a clean and hygienic environment is critical to preventing foodborne illness.");
  add(30, "printed p. 30",
    "A customer paying at a service window, above I need Affordability.",
    "# I need\u2026 Affordability\n\nThis aspect of the fast food experience refers to the price of menu items, and the perceived value for money that customers receive. Customers are more likely to visit fast food establishments that offer affordable and accessible options, particularly during times of economic uncertainty. Affordability can also include the availability of deals, promotions, and loyalty programs that make the fast food experience more accessible to customers on a budget. By offering affordable options, fast food companies can attract a larger and more diverse customer base, and can build customer loyalty over time.");
  add(31, "printed p. 31",
    "The left half of a darkened photo of a cook lowering a basket of chicken pieces into a fryer, with the heading I desire and a short paragraph.",
    "# I desire\u2026\n\nThis topic focuses on the customer's emotional or experiential desires when it comes to fast food. It could include things like wanting to try new and exciting flavors, or wanting to have a memorable dining experience.This topic focuses on the customer's emotional or experiential desires when it comes to fast food. It could include things like wanting to try new and exciting flavors, or wanting to have a memorable dining experience.");
  add(32, "printed p. 32",
    "The right half of the darkened fryer photo, with the end of the paragraph.",
    CONT(31));
  add(33, "printed p. 33",
    "I desire Quality of Food, above a person holding up a bitten burger.",
    "# I desire\u2026 Quality of Food\n\nThis aspect of the fast food experience refers to the overall quality and taste of the food served by a fast food establishment. Customers value high-quality ingredients, fresh and flavorful menu items, and food that is prepared with care and attention to detail. Quality can be achieved through sourcing high-quality ingredients, using fresh produce, and investing in kitchen equipment and staff training. By providing high-quality food, fast food companies can build customer loyalty and differentiate themselves from competitors.");
  add(34, "printed p. 34",
    "A sandwich's ingredients floating above a plate, above I desire Nutrition.",
    "# I desire\u2026 Nutrition\n\nThis element of the fast food experience refers to the perceived healthfulness and nutritional value of menu items. Customers today are more health-conscious and are looking for fast food options that are lower in calories, fat, and sodium, and higher in fiber, protein, and vitamins. Fast food companies can respond to this trend by offering healthier options on their menus, including salads, grilled items, and plant-based proteins.");
  add(35, "printed p. 35",
    "A wooden tray of burgers, corn and potato wedges beside peppers, above I desire Variety.",
    "# I desire\u2026 Variety\n\nThis aspect of the fast food experience refers to the range of menu items offered by a fast food establishment. Customers value fast food companies that offer a diverse range of menu items, including vegetarian and vegan options, as well as seasonal and limited-time offerings. By providing a wide range of menu options, fast food companies can cater to a larger customer base and differentiate themselves from competitors.");
  add(36, "printed p. 36",
    "I desire Consistency, above a steel commercial kitchen.",
    "# I desire\u2026 Consistency\n\nThis element of the fast food experience refers to the ability of a fast food establishment to provide the same quality and taste of menu items consistently, across different locations and over time. Customers place a high value on consistency, and are more likely to return to a fast food establishment that provides the same level of quality and taste in their food. Consistency can be achieved through standardized recipes, training programs for staff, and regular quality control measures");
  add(37, "printed p. 37",
    "The left half of a full-page advertisement on a pale grey background: a burger shaped like an app icon sits at the fold, with the caption The new McDonald's app running across both pages.",
    "The new McDonald's app\n\nWe claim no ownership of this advertisement. It is printed only to illustrate and exemplify research.", { credit: "We claim no ownership of this advertisement. It is printed only to illustrate and exemplify research." });
  add(38, "printed p. 38",
    "The right half of the advertisement, with the end of the caption and the note that the magazine claims no ownership of it.",
    CONT(37));
  add(39, "printed p. 39",
    "The left half of a photo of a hand taking a slice from a pizza box beside a phone and laptop, faded to white. The heading Design Opportunities runs across the fold, with an introduction underneath.",
    "# Design Opportunities\n\nThrough research and analysis, we have identified areas where fast food brands can improve their customer experience. Our design opportunities aim to provide innovative solutions that enhance the overall fast food experience for customers, from the moment they walk through the door to the moment they leave with their meal.");
  add(40, "printed p. 40",
    "The right half of the faded pizza-and-laptop photo, with the end of the heading and the introduction.",
    CONT(39));

  /* ── Printed pages 41 to 48: added in 2026. The 2023 edition ran Healthy Menu Options, Personalized Codes, Mobile Kiosks and
        Contactless Ordering here. ── */
  var NEW = { added: true };
  add(41, "printed p. 41, added 2026",
    "A concept render of a dark blue, van-shaped automated kiosk on a plaza, with an open hatch showing meals in lit compartments and a queue of customers, and an Amazon smile on its side. Below, the heading Automated Food Kiosk, Concept 1, Amazon Go + Rivian, a short description, and three round insets: a palm on a scanner, a tray dispensing sealed boxes, and a hand taking a box.",
    "# Automated Food Kiosk\n\nConcept 1: Amazon Go + Rivian\n\nA mobile, automated pick-and-go kiosk. Pay with a palm scan, pick your meal directly, and walk away with a sealed bento-style box with flight-meal-inspired portions.\n\nSealed boxes, honest portions. A pitch concept designed for Amazon Go + Rivian.\n\n1 Scan palm, to check in\n2 Pick your meal, the machine dispenses\n3 Grab and go, seamless exit", { added: true, credit: "Render by Gaurav Dalbhanjan" });
  add(42, "printed p. 42, added 2026",
    "A concept render of a silver, enclosed, driverless van-shaped kiosk with a solar-panel awning raised over a serving hatch, a humanoid robot handing out a box, at dusk with a city skyline behind. Below, the heading Automated Food Kiosk, Concept 2, Tesla, a short description, and three views of the van: enclosed front, transit mode and kiosk detail.",
    "# Automated Food Kiosk\n\nConcept 2: Tesla\n\nThe same pick-and-go system as a cyber kiosk, inspired by the Cybercab.\n\nA pitch concept designed for Tesla.\n\nEnclosed front, autonomous, no windscreen\nTransit mode, driverless\nKiosk detail, the automated service bay", NEW);
  add(43, "printed p. 43, added 2026",
    "A photograph of the Chef countertop device prototype: a cream cylindrical base holding an upright screen with recipe tiles, beside a brass-coloured stand, on a grey background. Below, the heading Chef, The countertop device, a description and a prototype label.",
    "# Chef\n\nThe countertop device\n\nHands-free guidance on the counter: projector, magnetic base, a stand that tilts up to 125\u00B0.\n\nPrototype, 2023, piloted with 25 people.", NEW);
  add(44, "printed p. 44, added 2026",
    "The Chef device in use: a dark screen showing a Caesar salad recipe, with the current step highlighted in green, held upright in a soft cream base on a counter. A dark box reads Chef, in use.",
    "# Chef, in use\n\nOn the counter, the recipe steps stay in view while your hands stay free.", NEW);
  add(45, "printed p. 45, added 2026",
    "Two phone screens of the SousChef Lite app on an amber background: the Pantry list with items running low, and the Ask Sous Chef screen with recipe cards. Below, the heading SousChef Lite and a description.",
    "# SousChef Lite\n\nPantry-first and private. 3,090 recipes, and every safety number comes from a source.\n\nLive, 2026.", NEW);
  add(46, "printed p. 46, added 2026",
    "The SousChef Lite cook mode on a phone: Steak and Pepper Stir-Fry, step 1 of 7, with a timer, action and ingredient icons, and Back and Next step buttons. Beside it, the heading Cook mode.",
    "# Cook mode\n\nOne step at a time, with its ingredients and a timer, and Next step to move on.", NEW);
  add(47, "printed p. 47, added 2026",
    "A page in portfolio orange headed Values, listing six values, each with one short line: Recognisable, Care, Warm, Calm, Honest and Easy.",
    "# Values\n\nSix words that every decision answers to.\n\nRecognisable. Warm colours that are seen from far.\nCare. The mark is a person, not a product.\nWarm. Colours that invite you to stay.\nCalm. Flat and quiet. No outlines, no lettering.\nHonest. Every safety number comes from a source.\nEasy. Select, don't search.", NEW);
  add(48, "printed p. 48, added 2026",
    "The SousChef mark on a dark page: a chef in a toque, face lifted, giving the chef's kiss, in light amber and amber on portfolio orange. Below, the heading The mark and a description.",
    "# The mark\n\nA chef in a toque, face lifted, giving the chef's kiss. Light amber on portfolio orange, with no lettering inside the mark.\n\nLive, 2026.", NEW);

  add(49, "printed p. 49",
    "The left half of a night photograph of a drive-thru restaurant with a lit sign, beside the start of a quotation about fast food that runs across the fold.",
    "\"Fast food is like a shortcut to a good time.\"\n\nJerry Seinfeld", { credit: "Photo by Mikechie Esparagoza" });
  add(50, "printed p. 50",
    "The right half of the night photograph, with the end of the quotation attributed to Jerry Seinfeld.",
    CONT(49));
  add(51, "printed p. 51",
    "Conclusion, on a dark photo of a burger on a board.",
    "# Conclusion\n\nAs we come to the end of our exploration of the ideal experience of fast food, we can see that there are many factors that contribute to a satisfying fast food experience. Our research has shown that customers value convenience, deliciousness, and pleasing experiences when it comes to fast food. They also desire consistency, variety, nutrition, and quality of food, while needing efficiency, cleanliness, accessibility, and affordability.\n\nOur design opportunities for fast food establishments include offering healthy menu options, personalized codes, mobile kiosks, and contactless ordering. These design opportunities can help fast food restaurants");
  add(52, "printed p. 52",
    "Acknowledgement, on a white page.",
    "# Acknowledgement\n\nWe would like to express our sincere gratitude to all the participants who generously shared their emotions, opinions, insights, experiences, and perspectives with us. Without their invaluable contributions, this magazine would not have been possible.\n\nWe would also like to extend our heartfelt thanks to our professor, Jeehoon Shin, whose expertise and guidance have been instrumental in helping us to develop this publication.\n\nLastly, we would like to thank Lextant for providing us the framework and training in order to create this publication.");
  add(53, "printed p. 53",
    "The credits page: image sources, the five team members, the professor and Lextant, in black text on white.",
    "# Credits\n\nImages\nPexels\nAdobe Stock\nVector Stock\n\nOur Team\nRuibing Jiang (MA in Service Design)\nSuswara Moola (MFA in Design Management)\nVishal Parmar (MA in Design of Sustainability)\nGaurav Dalbhanjan (MA in Industrial Design)\nAiman Ahmed (MFA Graphic Design and Visual Experience)\n\nOur Professor\nJeehoon Shin, Methods of Contextual Research (IDUS 711)\n\nLextant\nTools, guide and framework.");
  add(54, "back cover",
    "The back cover: a close-up of orange chips with the SCAD logo and the names of the five team members underneath.",
    "SCAD, The University for Creative Careers.\n\nAiman Ahmed | Ruibing Jiang | Suswara Moola | Vishal Parmar | Gaurav Dalbhanjan");

  P.forEach(function (p) { p.w = 1236; p.h = 1600; p.tw = 185; p.th_h = 240; });

  window.SOUSCHEF_MAG = {
    pages: P,
    printedTotal: 54,
    credits: [
      "Photo by Negative Space (printed p. 3)",
      "Photo by Mikechie Esparagoza (printed p. 49)",
      "Advertisements on printed pp. 17 and 37: \u201CWe claim no ownership of this advertisement. It is printed only to illustrate and exemplify research.\u201D",
      "Images: Pexels, Adobe Stock, Vector Stock (printed p. 53)"
    ]
  };
})();
