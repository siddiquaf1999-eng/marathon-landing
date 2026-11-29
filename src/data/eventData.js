// Central Event Configuration with Client's Official Details

export const EVENT_DATA = {
  name: "FITNESS MARATHON",
  shortName: "FITNESS MARATHON",
  organizer: "24x7 Female Exclusive Fitness Centre",
  tagline: "Promoting health, fitness, strength and an active lifestyle.",
  edition: "2026 Edition",
  date: "27 December 2026",
  time: "6:00 AM",
  venue: "To Be Confirmed",
  contact: {
    phone: "+91 72070 57323",
    email: "info@femalefitness247.com",
    whatsapp: "+917207057323"
  },
  categories: [
    {
      id: "fun-run",
      name: "Fun Run (3 KM)",
      baseAmount: 499,
      tshirtAddon: 100,
      summary: "3 KM community fun run open to beginners & fitness enthusiasts (+ ₹100 optional for official T-shirt)."
    },
    {
      id: "challenge-run",
      name: "Challenge Run (5 KM)",
      baseAmount: 899,
      tshirtAddon: 0,
      summary: "5 KM timed competitive challenge run (T-shirt already included)."
    }
  ],
  ageCategories: [
    { value: "14-20", label: "14 - 20", min: 14, max: 20 },
    { value: "21-35", label: "21 - 35", min: 21, max: 35 },
    { value: "36-50", label: "36 - 50", min: 36, max: 50 },
    { value: "51-65", label: "51 - 65", min: 51, max: 65 }
  ],
  terms: [
    {
      title: "Age Eligibility",
      body: "Participation is open to women aged 14 to 65 years only."
    },
    {
      title: "Parental Consent",
      body: "Participants below 18 years must submit written consent from a parent or legal guardian. The parent/guardian must acknowledge the participant's involvement in the event."
    },
    {
      title: "Registration",
      body: "Registration is confirmed only after successful payment and submission of the required details."
    },
    {
      title: "Health & Fitness",
      body: "Participants must be physically fit and medically capable of participating in a 3 KM or 5 KM run. Anyone with a medical condition that may affect their participation should consult a doctor before registering."
    },
    {
      title: "Personal Responsibility",
      body: "Participants are responsible for their own health, safety and personal belongings throughout the event."
    },
    {
      title: "Medical Assistance",
      body: "Basic first aid and emergency assistance will be arranged by the organizers. Participants must immediately inform event officials if they experience discomfort or injury."
    },
    {
      title: "Reporting Time",
      body: "Participants must report at the venue at the designated reporting time and follow the instructions provided by the organizers."
    },
    {
      title: "Event Rules",
      body: "Participants must follow the designated running route, safety instructions, traffic regulations and directions given by event marshals and officials."
    },
    {
      title: "No Refund Policy",
      body: "Registration fees are non-refundable and non-transferable, except where otherwise decided by the organizers."
    },
    {
      title: "Event Changes",
      body: "The organizers reserve the right to modify the event schedule, route or arrangements due to weather conditions, safety concerns, government restrictions or unforeseen circumstances."
    },
    {
      title: "Disqualification",
      body: "Any participant found violating event rules, behaving inappropriately or engaging in unsafe conduct may be disqualified."
    },
    {
      title: "Photography & Videography",
      body: "Photographs and videos taken during the event may be used by the organizers for promotional, marketing and social media purposes. Participants may raise any consent concerns with the organizers before the event."
    },
    {
      title: "Liability",
      body: "The organizers will take reasonable precautions to ensure participant safety. However, participants acknowledge the inherent risks associated with running events and agree to participate responsibly. Nothing in these terms excludes liability that cannot legally be excluded."
    },
    {
      title: "Final Decision",
      body: "The organizers' decisions regarding event management, safety and participation will be final, subject to applicable laws."
    }
  ],
  termsConfirmationText:
    "By registering for the event, participants confirm that they have read, understood and agreed to the above Terms & Conditions.",
  stats: [
    { value: "24x7", label: "Female Fitness Centre" },
    { value: "1,000+", label: "Participants Expected" },
    { value: "Strength", label: "& Active Lifestyle" },
    { value: "100%", label: "Finisher Medals" }
  ],
  perks: [
    {
      title: "Fitness Marathon T-Shirt",
      desc: "Exclusive athletic tee engineered for running comfort and active movement.",
      icon: "Shirt"
    },
    {
      title: "Finisher Metal Medal",
      desc: "Commemorative metal medal celebrating your personal achievement and strength.",
      icon: "Medal"
    },
    {
      title: "RFID Chip Timing",
      desc: "Accurate electronic chip timing to track your official race time and pace.",
      icon: "Timer"
    },
    {
      title: "Hydration & Energy Support",
      desc: "Dedicated hydration zones with electrolytes, fresh fruit, and medical teams.",
      icon: "Droplets"
    },
    {
      title: "Healthy Post-Run Refreshments",
      desc: "Nutritious recovery breakfast and fresh energy beverages after the run.",
      icon: "Utensils"
    },
    {
      title: "Verified E-Certificate",
      desc: "Official completion certificate ready to download, save, and share proudly.",
      icon: "Award"
    }
  ],
  schedule: [
    {
      time: "6:00 AM",
      event: "Participant Reporting",
      desc: "Attendance and bib number distribution."
    },
    {
      time: "6:30 AM",
      event: "Warm-up Session",
      desc: "Stretching and fitness activities"
    },
    {
      time: "6:45 AM",
      event: "Opening Ceremony",
      desc: "Welcome speech and event instructions"
    },
    {
      time: "7:00 AM",
      event: "Marathon Flag-off",
      desc: ""
    },
    {
      time: "8:30 - 9:30 AM",
      event: "Prize Distribution",
      desc: "Winners, certificates and photographs"
    }
  ],
  navLinks: [
    { label: "About", href: "#about" },
    { label: "Perks", href: "#perks" },
    { label: "Schedule", href: "#schedule" },
    { label: "Register", href: "#register" }
  ]
};
