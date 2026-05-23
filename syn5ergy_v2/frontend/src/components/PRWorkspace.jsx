import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, 
  Globe, 
  AlertTriangle, 
  TrendingDown, 
  Send, 
  ShieldAlert, 
  Users, 
  Sparkles, 
  Clock,
  Building,
  ArrowRight
} from 'lucide-react';

// ─── SCENARIO DETAILED REGISTRY FOR PR ROLE ─────────────────────────────────
const PR_SCENARIOS_DATA = {
  boeing_737max_crisis: {
    title: "Boeing 737 MAX Crisis",
    sponsorStatus: "CRITICAL ALERT: International Aviation Unions and global carriers demand complete software audit and immediate fleet groundings.",
    executiveDms: [
      { sender: 'CEO', text: 'Should we recommend the FAA ground the fleet? It will cost billions.', time: '14:24' },
      { sender: 'Legal Counsel', text: 'Do not acknowledge MCAS role directly! That makes us open to multi-billion dollar lawsuits. Reframe as sensor noise.', time: '14:26' }
    ],
    initialQuestion: {
      source: 'Reuters',
      text: 'Whistleblowers released internal emails showing MCAS design warnings were bypassed. Can you confirm if Boeing prioritized scheduling over safety?'
    },
    journalistPool: [
      { source: 'Bloomberg', text: 'FAA is meeting privately right now. If Boeing does not announce a voluntary grounding, they may issue an emergency mandate. What is your statement?' },
      { source: 'Associated Press', text: 'Families of the crash victims are calling for a criminal probe into the cockpit software certification process. How does Boeing respond?' },
      { source: 'WSJ', text: 'Stock has plummeted 18% in three trading days. Is the Board discussing CEO resignation?' },
      { source: 'Wired', text: 'Independent pilots report that MCAS override instructions were deliberately left out of flight manuals. Is this true?' }
    ],
    initialTweets: [
      { handle: '@safety_first', text: "MCAS is literally pushing the nose down and pilots had 10 seconds to respond? This is a design crime! #737MAX #GroundTheFleet", likes: 1400, retweets: 820 },
      { handle: '@flyer_weekly', text: "FAA should have grounded these planes weeks ago! Why are they still flying in the US while Europe bans them? 😡 #Boycott737MAX", likes: 2100, retweets: 1100 },
      { handle: '@aviation_insider', text: "Leaked internal mails show Boeing calling MCAS 'safe' to avoid pilot simulator training costs. Absolute greed.", likes: 890, retweets: 430 }
    ],
    tickerTweets: [
      "Airlines around the world are canceling orders for the MAX. Massive financial hit incoming.",
      "Boeing engineers are reporting deep friction with senior managers over the MCAS sensor specifications.",
      "Aviation safety experts warn that standard angle-of-attack sensors are vulnerable to single-point-of-failure blocks.",
      "Angry travelers are checking booking engines to explicitly avoid 737 MAX flights."
    ],
    phase1: {
      apology: {
        label: "Issue Profound Apology",
        action: "Express deep sympathy to victim families, admit company fault, and promise full transparency.",
        risk: "Medium Risk",
        command: "pr_intent: Profound Apology"
      },
      defend: {
        label: "Defend Pilot Training",
        action: "Suggest that standard pilot emergency protocols and AoA sensor checklists were not followed.",
        risk: "High Risk",
        command: "pr_intent: Defend Pilot Training"
      }
    },
    phase2: {
      apology: [
        {
          label: "Initiate Voluntary Recall",
          action: "Proactively recommend complete fleet grounding to the FAA for a comprehensive software overhaul.",
          risk: "Low Risk",
          command: "pr_intent: Initiate Voluntary Recall"
        },
        {
          label: "Victim Compensation Fund",
          action: "Announce an immediate $100M support and victim assistance fund for the families.",
          risk: "Low Risk",
          command: "pr_intent: Victim Compensation Fund"
        }
      ],
      defend: [
        {
          label: "Issue Training Bulletins",
          action: "Publish updated emergency manuals and procedures rather than halting manufacturing lines.",
          risk: "High Risk",
          command: "pr_intent: Issue Training Bulletins"
        },
        {
          label: "Blame Parts Supplier",
          action: "Shift structural liability to the external subcontractor that manufactured the Angle of Attack sensor.",
          risk: "High Risk",
          command: "pr_intent: Blame Parts Supplier"
        }
      ]
    },
    phase3: {
      opt_a1: [
        {
          label: "Mandate Simulator Training",
          action: "Make full motion-simulator training mandatory for all airline pilots before flying the MAX.",
          risk: "Medium Risk",
          command: "pr_intent: Mandate Simulator Training"
        },
        {
          label: "Redesign AoA Sensor Logic",
          action: "Implement dual angle-of-attack sensor cross-checks with automatic MCAS disablement on disagreement.",
          risk: "Low Risk",
          command: "pr_intent: Redesign AoA Sensor logic"
        }
      ],
      opt_a2: [
        {
          label: "Establish Safety Oversight Board",
          action: "Create an independent customer safety board led by retired FAA inspectors to audit flight systems.",
          risk: "Low Risk",
          command: "pr_intent: Establish Safety Board"
        },
        {
          label: "Offer Airline Rebates",
          action: "Provide cash rebates and credit facilities to grounded carriers to prevent order cancellations.",
          risk: "Medium Risk",
          command: "pr_intent: Offer Airline Rebates"
        }
      ],
      opt_d1: [
        {
          label: "Publish Crew Alert Procedures",
          action: "Issue quick reference handbook alerts instructing flight crews on how to run runaway stabilizer trim checklists.",
          risk: "High Risk",
          command: "pr_intent: Crew Alert Procedures"
        },
        {
          label: "Minimize Simulator Necessity",
          action: "Reiterate to airline customers that iPad-based training is sufficient for the MAX update.",
          risk: "Critical Risk",
          command: "pr_intent: Minimize Simulator"
        }
      ],
      opt_d2: [
        {
          label: "Demand Supplier Audit",
          action: "Demand a comprehensive quality assurance audit of the subcontractor's sensor assembly lines.",
          risk: "High Risk",
          command: "pr_intent: Demand Supplier Audit"
        },
        {
          label: "File Breach of Contract",
          action: "Initiate legal proceedings against the sensor supplier for delivering defective critical hardware.",
          risk: "High Risk",
          command: "pr_intent: File Supplier Suit"
        }
      ]
    },
    customPlaceholder: "Draft a safety commitment statement detailing MCAS engineering redesign audits..."
  },
  ghc_crisis: {
    title: "GHC Registration Crisis",
    sponsorStatus: "HIGH ALERT: Major sponsors Google and Microsoft demand immediate audits of candidate registration loops.",
    executiveDms: [
      { sender: 'CEO', text: 'Do not apologize directly! That makes us open to lawsuits. Spin this as a high engineering standard.', time: '14:24' },
      { sender: 'Legal Counsel', text: 'Admitting fault in public statements invalidates our liability limits. Use passive phrasing.', time: '14:26' }
    ],
    initialQuestion: {
      source: 'Reuters',
      text: 'Viral leaks show internal logs of male candidates using female aliases to hijack premium GHC slots. Can you confirm if these screenshots are authentic?'
    },
    journalistPool: [
      { source: 'Bloomberg', text: 'Sponsors are threatening a full boycott if a third-party recruitment audit is not announced in the next 15 minutes. What is your response?' },
      { source: 'Wired', text: 'Our sources say Legal Counsel has instructed representatives to remain silent. Is this an admission of systematic slot hijacking?' },
      { source: 'Associated Press', text: 'Attendees are protesting in the corporate pavilion. Junior booth staff are walking off. Why is the executive speaker refusing to comment?' },
      { source: 'WSJ', text: 'Three university partners just suspended candidate referrals. How does Syn5ergy plan to restore recruitment integrity?' }
    ],
    initialTweets: [
      { handle: '@tech_ally', text: 'Leaked GHC recruitment logs prove it was a total setup! Males routing to premium slots under female names? DISGUSTING! 😡 #BoycottGHC', likes: 1400, retweets: 820 },
      { handle: '@dei_advocate', text: 'Unbelievable. Top sponsors are already pulling out. We demand executive resignation immediately. #GHC26 #WomenInTech', likes: 2100, retweets: 1100 },
      { handle: '@journalist_jess', text: 'Standing outside GHC Hall A. Massive crowd forming. PR desk has been silent for 20 minutes. What are they hiding? #GHCLeaks', likes: 890, retweets: 430 }
    ],
    tickerTweets: [
      "Protesters are blocking booth entries inside the corporate pavilion.",
      "Joint sponsor ultimatum delivered. Corporate brands demand immediate engineering audits.",
      "Leaked slack channels show developers making fun of registration filters.",
      "Academic partners are suspending student referrals until GHC issues an official statement."
    ],
    phase1: {
      apology: {
        label: "Acknowledge and Apologize",
        action: "Issue transparent apology, acknowledge GHC keynote statements, and reassure booth coordinators.",
        risk: "Medium Risk",
        command: "pr_intent: Apologize and Reassure"
      },
      defend: {
        label: "Defend Meritocracy",
        action: "Defend high SRE engineering standards. Reframe incident as a database vendor registration glitch.",
        risk: "High Risk",
        command: "pr_intent: Defend meritocracy"
      }
    },
    phase2: {
      apology: [
        {
          label: "Launch Diversity Audit",
          action: "Announce a 3rd party independent audit of SRE recruitment workflows.",
          risk: "Low Risk",
          command: "pr_intent: Launch Diversity Audit"
        },
        {
          label: "Support Booth Staff",
          action: "Distribute structured communication rules and booth safety support guidelines.",
          risk: "Low Risk",
          command: "pr_intent: Coach Booth Staff"
        }
      ],
      defend: [
        {
          label: "Threaten Legal Action",
          action: "Send cease-and-desist letters to individuals sharing internal recruitment logs.",
          risk: "High Risk",
          command: "pr_intent: Threaten Legal Action"
        },
        {
          label: "Ban Social Leakers",
          action: "Instruct social platforms to delete screenshots and suspend accounts posting database files.",
          risk: "High Risk",
          command: "pr_intent: Ban Social Leakers"
        }
      ]
    },
    phase3: {
      opt_a1: [
        {
          label: "Revoke Hijacked Registrations",
          action: "Immediately invalidate and refund all registrations found in violation of the diversity guidelines.",
          risk: "Low Risk",
          command: "pr_intent: Revoke Registrations"
        },
        {
          label: "Provide Virtual Access",
          action: "Offer free virtual access and exclusive career fair matching to all waitlisted candidates.",
          risk: "Low Risk",
          command: "pr_intent: Provide Virtual Access"
        }
      ],
      opt_a2: [
        {
          label: "Add Security Personnel",
          action: "Deploy extra security staff to protect booth representatives from hostile on-site confrontations.",
          risk: "Low Risk",
          command: "pr_intent: Add Security"
        },
        {
          label: "Establish Safe Haven Zones",
          action: "Create restricted-access lounges for staff and sponsors to regroup and hold private briefings.",
          risk: "Low Risk",
          command: "pr_intent: Safe Haven Zones"
        }
      ],
      opt_d1: [
        {
          label: "Enforce NDA Claims",
          action: "Send formal cease-and-desist warnings to employees suspected of leaking internal Slack channels.",
          risk: "High Risk",
          command: "pr_intent: Enforce NDAs"
        },
        {
          label: "Sue for Copyright Violation",
          action: "File DMCA takedown requests to remove the leaked registration source files hosted on public sites.",
          risk: "High Risk",
          command: "pr_intent: Sue for DMCA"
        }
      ],
      opt_d2: [
        {
          label: "Publish Platform Terms Warning",
          action: "Warn that any user sharing database screenshots will have their active ticket revoked and accounts deleted.",
          risk: "High Risk",
          command: "pr_intent: Terms Warning"
        },
        {
          label: "Mute Keyword Mentions",
          action: "Request social platforms filter and suppress hashtags related to the registration leaks.",
          risk: "High Risk",
          command: "pr_intent: Mute Keywords"
        }
      ]
    },
    customPlaceholder: "Draft a custom Diversity/Recruiting commitment statement..."
  },
  pepsi_ad_backlash: {
    title: "Pepsi Ad Backlash",
    sponsorStatus: "PANIC STATIONS: Civil rights groups call for national boycott of all PepsiCo products after tone-deaf ad release.",
    executiveDms: [
      { sender: 'CEO', text: 'We spent millions on this spot. Can we reframe this as a call for peaceful dialogue?', time: '14:24' },
      { sender: 'Marketing VP', text: 'Pulling the ad admits defeat. Let is stand for 24 hours to let metrics stabilize.', time: '14:26' }
    ],
    initialQuestion: {
      source: 'CNN',
      text: 'Your new commercial shows a model handing a soda to a riot officer to resolve police brutality. Did your creative team test this ad with actual civil rights groups?'
    },
    journalistPool: [
      { source: 'Associated Press', text: 'The lead actor in the ad just issued a public statement expressing deep regret. Will Pepsi pull the ad immediately?' },
      { source: 'Wired', text: 'We have internal reports of several senior marketing employees resigning over this campaign. Can you comment?' },
      { source: 'WSJ', text: 'Stock has fallen 3% today. How will Pepsi restore its relationship with minority advocacy groups?' },
      { source: 'TechCrunch', text: 'Social media metrics show 99% negative sentiment. Is a full executive creative team restructure underway?' }
    ],
    initialTweets: [
      { handle: '@culture_now', text: "Using a soda can to solve police brutality and systemic racism? Who approved this tone-deaf mess? #PepsiAd", likes: 1400, retweets: 820 },
      { handle: '@protest_lens', text: "This is the most co-opted, commercialized garbage I have ever seen. Disrespectful to actual movements. #Shame", likes: 2100, retweets: 1100 },
      { handle: '@brand_fail', text: "Pepsi thought a model walking through a crowd with a beverage could heal the world. Peak corporate delusion.", likes: 890, retweets: 430 }
    ],
    tickerTweets: [
      "Boycott Pepsi hashtags are trending #1 worldwide.",
      "Retailers in major cities report customers moving Pepsi cans to the back of the shelves.",
      "Marketing influencers are breaking down the ad frame-by-frame as a case study in disaster.",
      "Celebrities are deleting sponsor posts associated with the brand."
    ],
    phase1: {
      apology: {
        label: "Pull Ad and Apologize",
        action: "Remove the advertisement from all platforms immediately and issue a sincere apology for missing the mark.",
        risk: "Low Risk",
        command: "pr_intent: Pull Ad and Apologize"
      },
      defend: {
        label: "Defend Creative Vision",
        action: "Issue a statement defending the commercial as a global message of peace, unity, and understanding.",
        risk: "High Risk",
        command: "pr_intent: Defend Creative Vision"
      }
    },
    phase2: {
      apology: [
        {
          label: "Hire DEI Consulting Agency",
          action: "Partner with a minority-led consulting firm to review all future marketing campaigns and creative briefs.",
          risk: "Low Risk",
          command: "pr_intent: Hire DEI Agency"
        },
        {
          label: "Internal Creative Overhaul",
          action: "Overhaul the internal marketing review board and establish strict sensitivity panels for all visual spots.",
          risk: "Low Risk",
          command: "pr_intent: Internal Creative Overhaul"
        }
      ],
      defend: [
        {
          label: "Mute Social Channels",
          action: "Disable all public comments and replies across global brand social handles to restrict backlash.",
          risk: "High Risk",
          command: "pr_intent: Mute Social Channels"
        },
        {
          label: "Deflect to Creative Director",
          action: "Shift blame to the external creative director, suggesting they had ultimate editorial freedom on the final cut.",
          risk: "High Risk",
          command: "pr_intent: Deflect to Creative Director"
        }
      ]
    },
    phase3: {
      opt_a1: [
        {
          label: "Launch Community Fund",
          action: "Commit $10M to grassroots civil rights and community-policing dialogue organizations.",
          risk: "Low Risk",
          command: "pr_intent: Community Fund"
        },
        {
          label: "Sponsor Minority Creators",
          action: "Establish a permanent mentorship and funding pipeline for underrepresented directors and writers.",
          risk: "Low Risk",
          command: "pr_intent: Sponsor Creators"
        }
      ],
      opt_a2: [
        {
          label: "Restructure Executive Marketing",
          action: "Replace the chief creative officer and bring in an experienced external brand consultant.",
          risk: "Low Risk",
          command: "pr_intent: Restructure Marketing"
        },
        {
          label: "Mandate Cultural Training",
          action: "Require all global marketing and agency personnel to undergo intensive cultural sensitivity training.",
          risk: "Low Risk",
          command: "pr_intent: Cultural Training"
        }
      ],
      opt_d1: [
        {
          label: "Disable Comments on Youtube",
          action: "Turn off comments and hide likes/dislikes on the ad upload to prevent coordinated downvoting.",
          risk: "High Risk",
          command: "pr_intent: Disable YT Comments"
        },
        {
          label: "Issue Platform Defense Blog",
          action: "Release a blog post explaining that public backlash is due to internet trolls co-opting the narrative.",
          risk: "High Risk",
          command: "pr_intent: Troll Defense"
        }
      ],
      opt_d2: [
        {
          label: "Terminate Agency Contract",
          action: "Publicly terminate the contract with the external advertising agency that conceptualized the ad.",
          risk: "High Risk",
          command: "pr_intent: Terminate Agency"
        },
        {
          label: "Release Pre-Production Memos",
          action: "Publish emails showing the creative director insisted on keeping the officer-handout scene.",
          risk: "High Risk",
          command: "pr_intent: Release Memos"
        }
      ]
    },
    customPlaceholder: "Draft a brand sensitivity commitment statement..."
  },
  samsung_note7_recall: {
    title: "Samsung Note 7 Recall",
    sponsorStatus: "WARNING: Federal Aviation Administration (FAA) bans Galaxy Note 7 devices on all commercial flights.",
    executiveDms: [
      { sender: 'CEO', text: 'A full recall of 2.5 million phones is a financial nightmare. Push the firmware update to limit battery charge first.', time: '14:24' },
      { sender: 'Safety Lead', text: 'We have reports of device combustion in non-aviation environments. We must issue a full recall.', time: '14:26' }
    ],
    initialQuestion: {
      source: 'TechCrunch',
      text: 'A Galaxy Note 7 exploded inside an airliner cabin, forcing an emergency evacuation. How can Samsung claim this is an isolated battery issue?'
    },
    journalistPool: [
      { source: 'Reuters', text: 'Regulators are threatening to ban all Galaxy devices from mail transportation. Will you initiate a full recall program?' },
      { source: 'Bloomberg', text: 'Financial analysts expect Note 7 failures to wipe $5 billion off your quarterly profits. What is your recovery timeline?' },
      { source: 'Wired', text: 'Is it true that Samsung rushed pre-market battery testing to beat the new iPhone release date?' },
      { source: 'Associated Press', text: 'Hospitals are reporting patients with 2nd-degree burns from exploding pockets. How will Samsung compensate these victims?' }
    ],
    initialTweets: [
      { handle: '@gadget_guy', text: "My Note 7 literally melted my bedside table last night. Samsung says it is isolated? NO WAY. #Note7 #ExplodingBattery", likes: 1400, retweets: 820 },
      { handle: '@travel_safe', text: "They are announcing note 7 bans on planes. It feels like we are carrying pocket bombs. Unreal. #FAA", likes: 2100, retweets: 1100 },
      { handle: '@tech_investor', text: "Note 7 recalls will cost $5 billion. Will the brand recover or is this the end of the Galaxy line?", likes: 890, retweets: 430 }
    ],
    tickerTweets: [
      "FAA warning signs posted at all airport check-in counters.",
      "Note 7 trade-in value drops to absolute zero on secondary markets.",
      "Tech channels are posting compilation videos of Note 7 devices burning through tables.",
      "Battery suppliers are pointing fingers at Samsung's aggressive internal chassis spacing design."
    ],
    phase1: {
      apology: {
        label: "Acknowledge Battery Flaw",
        action: "Acknowledge thermal design flaws in battery cells and apologize directly to affected global customers.",
        risk: "Medium Risk",
        command: "pr_intent: Acknowledge Battery Flaw"
      },
      defend: {
        label: "Frame as Isolated Incidents",
        action: "Claim incidents are caused by external impact or physical stress rather than systematic manufacturing defects.",
        risk: "High Risk",
        command: "pr_intent: Frame as Isolated Incidents"
      }
    },
    phase2: {
      apology: [
        {
          label: "Voluntary Recall Program",
          action: "Launch a global voluntary recall of all 2.5 million Galaxy Note 7 devices sold.",
          risk: "Low Risk",
          command: "pr_intent: Voluntary Recall Program"
        },
        {
          label: "Exchange Incentive Program",
          action: "Offer immediate trade-ins to Galaxy S7 with a $100 loyalty bill credit to keep users in ecosystem.",
          risk: "Low Risk",
          command: "pr_intent: Exchange Incentive Program"
        }
      ],
      defend: [
        {
          label: "Deploy Charge-Limit OTA",
          action: "Push a mandatory firmware update that restricts maximum charge level to 60% to suppress fires.",
          risk: "High Risk",
          command: "pr_intent: Deploy Charge-Limit OTA"
        },
        {
          label: "Blame Battery Subsidiary",
          action: "Shift corporate and legal liability to our battery manufacturing subsidiary, SDI.",
          risk: "High Risk",
          command: "pr_intent: Blame Battery Subsidiary"
        }
      ]
    },
    phase3: {
      opt_a1: [
        {
          label: "Offer Full Cash Refunds",
          action: "Allow any Note 7 customer to return the device for a full cash refund, regardless of purchase date.",
          risk: "Low Risk",
          command: "pr_intent: Full Refunds"
        },
        {
          label: "Deploy Fireproof Return Kits",
          action: "Mail customers specialized thermally-insulated, fireproof boxes for safe return shipping.",
          risk: "Low Risk",
          command: "pr_intent: Fireproof Boxes"
        }
      ],
      opt_a2: [
        {
          label: "Increase Loyalty Credit",
          action: "Increase the exchange credit to $150 for customers migrating to another flagship Galaxy device.",
          risk: "Low Risk",
          command: "pr_intent: Increase Credit"
        },
        {
          label: "Bundle Free Gear VR",
          action: "Provide a free Gear VR and wireless charger with every replacement Galaxy S7 device.",
          risk: "Low Risk",
          command: "pr_intent: Bundle Gear VR"
        }
      ],
      opt_d1: [
        {
          label: "Restrict Max Charge to 30%",
          action: "Push an emergency OTA patch further limiting the battery charge to 30% to enforce safety.",
          risk: "High Risk",
          command: "pr_intent: Restrict 30 percent"
        },
        {
          label: "Force Battery Discharge Popups",
          action: "Inject persistent, un-dismissible alerts warning users to power off their devices immediately.",
          risk: "High Risk",
          command: "pr_intent: Discharge Popups"
        }
      ],
      opt_d2: [
        {
          label: "Sue SDI for Damages",
          action: "File a multi-billion dollar lawsuit against SDI for producing cells that violated strict safety tolerances.",
          risk: "High Risk",
          command: "pr_intent: Sue SDI"
        },
        {
          label: "Re-source to ATL Batteries",
          action: "Announce that all replacement devices will exclusively use batteries sourced from Amperex Technology.",
          risk: "High Risk",
          command: "pr_intent: ATL Re-sourcing"
        }
      ]
    },
    customPlaceholder: "Draft a hardware safety recall and battery quality assurance statement..."
  },
  united_airlines_crisis: {
    title: "United Passenger Removal",
    sponsorStatus: "WARNING: United stock price drops by $1.4B as viral dragging video dominates global evening news broadcasts.",
    executiveDms: [
      { sender: 'CEO', text: 'Let is release a statement apologizing for having to \"re-accommodate\" the passenger. That keeps our SRE rules safe.', time: '14:24' },
      { sender: 'PR Director', text: 'Sir, using \"re-accommodate\" is enraging the public. We look completely sociopathic. We need a real apology.', time: '14:26' }
    ],
    initialQuestion: {
      source: 'WSJ',
      text: 'A paying passenger was violently dragged out of his seat, suffering a concussion, to free up space for United employees. Is this standard company policy?'
    },
    journalistPool: [
      { source: 'Reuters', text: 'Airport police state they were acting under United instructions. Will the CEO apologize to the passenger personally?' },
      { source: 'CNN', text: 'Calls for a global boycott are trending. Booking volume is down 12% in Asia. What is United immediate response?' },
      { source: 'Bloomberg', text: 'Several US Senators are calling for hearings on airline overbooking rules. How will you coordinate with regulators?' },
      { source: 'WSJ', text: 'Does United plan to fire the regional gate agents who ordered the police intervention?' }
    ],
    initialTweets: [
      { handle: '@travel_hacks', text: "United dragged a doctor out of his seat because they overbooked? Is this a commercial flight or a prison camp? #UnitedFlight3411", likes: 1400, retweets: 820 },
      { handle: '@boycott_united', text: "Never flying United again. Their CEO calling it a 're-accommodation' is the peak of gaslighting. #UnitedOutage", likes: 2100, retweets: 1100 },
      { handle: '@human_rights', text: "A paying passenger left bleeding and concussed for crew repositioning. Absolutely inexcusable.", likes: 890, retweets: 430 }
    ],
    tickerTweets: [
      "Viral video reaches 100 million views on social media.",
      "United crew members report hostile exchanges with passengers boarding flights.",
      "Legal experts warn that passenger contract-of-carriage rules do not authorize assault.",
      "Senator calls for an emergency FAA inquiry into airline overbooking practices."
    ],
    phase1: {
      apology: {
        label: "Acknowledge Brute Force",
        action: "Acknowledge the excessive force, express absolute horror at the treatment of the passenger, and issue a sincere apology.",
        risk: "Medium Risk",
        command: "pr_intent: Acknowledge Brute Force"
      },
      defend: {
        label: "Defend Overbooking Policy",
        action: "Cite standard airline contract of carriage rules and the necessity to transport active operational crew.",
        risk: "High Risk",
        command: "pr_intent: Defend Overbooking Policy"
      }
    },
    phase2: {
      apology: [
        {
          label: "Ban Involuntary Bumping",
          action: "Commit to a brand-new policy: no passenger already boarded will ever be involuntarily removed.",
          risk: "Low Risk",
          command: "pr_intent: Ban Involuntary Bumping"
        },
        {
          label: "Increase Compensation Cap",
          action: "Raise voluntary bumper compensation ceiling to $10,000 to resolve overbooking issues amicably.",
          risk: "Low Risk",
          command: "pr_intent: Increase Compensation Cap"
        }
      ],
      defend: [
        {
          label: "Blame Airport Security",
          action: "Release a statement noting the dragging was done by Chicago Department of Aviation officers, not airline staff.",
          risk: "High Risk",
          command: "pr_intent: Blame Airport Security"
        },
        {
          label: "Private Settlement Offer",
          action: "Instruct legal team to initiate private, confidential settlement talks with the passenger to bury the news.",
          risk: "High Risk",
          command: "pr_intent: Private Settlement Offer"
        }
      ]
    },
    phase3: {
      opt_a1: [
        {
          label: "Establish Passenger Charter",
          action: "Draft a legally binding Passenger Bill of Rights guaranteeing humane treatment during disruptions.",
          risk: "Low Risk",
          command: "pr_intent: Passenger Charter"
        },
        {
          label: "Implement Gate Bid Systems",
          action: "Deploy an automated auction bidding system in the app for volunteers before boarding begins.",
          risk: "Low Risk",
          command: "pr_intent: Gate Bid Systems"
        }
      ],
      opt_a2: [
        {
          label: "Authorize Spot Compensation",
          action: "Empower gate agents to issue up to $10,000 in visa gift cards immediately to resolve overbooking.",
          risk: "Low Risk",
          command: "pr_intent: Authorize Spot Comp"
        },
        {
          label: "Offer Lifetime Lounge Pass",
          action: "Add lifetime United Club lounge membership to the compensation package for severely bumped fliers.",
          risk: "Low Risk",
          command: "pr_intent: Lifetime Pass"
        }
      ],
      opt_d1: [
        {
          label: "Release Security Logs",
          action: "Publish the security officers' incident reports highlighting the passenger's non-compliant behavior.",
          risk: "High Risk",
          command: "pr_intent: Release Security Logs"
        },
        {
          label: "Request Police Probe",
          action: "Request the Chicago Police Department conduct an independent internal affairs investigation.",
          risk: "High Risk",
          command: "pr_intent: Request Police Probe"
        }
      ],
      opt_d2: [
        {
          label: "Require Strict NDA Clause",
          action: "Insist on a non-disclosure and non-disparagement clause as a prerequisite for the payout.",
          risk: "High Risk",
          command: "pr_intent: Strict NDA"
        },
        {
          label: "Offer Fast-Track Payout",
          action: "Propose an expedited, confidential cash settlement to the family to prevent depositions.",
          risk: "High Risk",
          command: "pr_intent: Fast-Track Payout"
        }
      ]
    },
    customPlaceholder: "Draft a passenger safety and dignity pledge statement..."
  },
  volkswagen_dieselgate: {
    title: "VW Clean Diesel Crisis",
    sponsorStatus: "CRITICAL: Environmental Protection Agency (EPA) initiates criminal investigation into Clean Air Act violations.",
    executiveDms: [
      { sender: 'CEO', text: ' Confessing to cheat software in 11 million cars is corporate suicide. Reframe as lab configuration errors.', time: '14:24' },
      { sender: 'Engineering Chief', text: 'The defeat device code is plain. Regulatory teams will extract it anyway. We must confess to survive.', time: '14:26' }
    ],
    initialQuestion: {
      source: 'Wired',
      text: 'Leaked code shows VW clean diesel engines detect dyno testing parameters and temporarily dial down emissions. Is this deliberate deception?'
    },
    journalistPool: [
      { source: 'Reuters', text: 'Your clean diesel cars emit 40x the legal NOx limit on real roads. Will VW voluntarily recall all affected diesel vehicles?' },
      { source: 'Bloomberg', text: 'Criminal fines from the DOJ could exceed $20 billion. What is your plan to prevent total company bankruptcy?' },
      { source: 'Associated Press', text: 'Class action lawsuits are forming. Angry owners demand full buybacks. Will VW refund diesel car purchasers?' },
      { source: 'WSJ', text: 'The Board is meeting to discuss the immediate removal of the CEO. Can you confirm?' }
    ],
    initialTweets: [
      { handle: '@clean_air', text: "VW marketed these as 'Clean Diesel' while emitting 40x the legal limit of NOx?! Absolute eco-fraud. #Dieselgate", likes: 1400, retweets: 820 },
      { handle: '@vw_driver', text: "I bought my TDI thinking I was helping the environment. I want my money back now, VW. #CheatDevice", likes: 2100, retweets: 1100 },
      { handle: '@auto_regulator', text: "This is a deliberate cheat code designed to turn clean modes on only during dyno testing. Systematic deceit.", likes: 890, retweets: 430 }
    ],
    tickerTweets: [
      "EPA suspends clean diesel sales certificates globally.",
      "VW stock drops 20% in Frankfurt trading, wiping out billions.",
      "Greenpeace staging protests outside the Wolfsburg manufacturing headquarters.",
      "Software developers are publishing the defeat device code snippet on GitHub."
    ],
    phase1: {
      apology: {
        label: "Confess EPA Deception",
        action: "Confess to installing defeat device software in diesel engines, and issue a global public apology.",
        risk: "Medium Risk",
        command: "pr_intent: Confess EPA Deception"
      },
      defend: {
        label: "Deny Systematic Cheat",
        action: "Suggest emissions differences are due to laboratory testing setup anomalies and instrument calibration.",
        risk: "High Risk",
        command: "pr_intent: Deny Systematic Cheat"
      }
    },
    phase2: {
      apology: [
        {
          label: "Global Diesel Recall",
          action: "Initiate immediate recalls of all 11 million affected diesel cars globally for engine recalibration.",
          risk: "Low Risk",
          command: "pr_intent: Global Diesel Recall"
        },
        {
          label: "Green EV Transition Pledge",
          action: "Commit $20 billion to transition VW's core production lines entirely to electric vehicles over 5 years.",
          risk: "Low Risk",
          command: "pr_intent: Green EV Transition Pledge"
        }
      ],
      defend: [
        {
          label: "Blame Rogue Engineers",
          action: "Announce that a small group of low-level software developers created the software without board knowledge.",
          risk: "High Risk",
          command: "pr_intent: Blame Rogue Engineers"
        },
        {
          label: "Challenge EPA Protocols",
          action: "File legal challenges questioning the scientific validity and consistency of EPA real-world road tests.",
          risk: "High Risk",
          command: "pr_intent: Challenge EPA Protocols"
        }
      ]
    },
    phase3: {
      opt_a1: [
        {
          label: "Offer Car Buybacks",
          action: "Announce a multi-billion dollar program to buy back affected TDI vehicles at pre-crisis market values.",
          risk: "Low Risk",
          command: "pr_intent: Car Buybacks"
        },
        {
          label: "Provide Cash Compensation",
          action: "Offer a $5,000 cash restitution package to owners who choose to keep and repair their cars.",
          risk: "Low Risk",
          command: "pr_intent: Cash Restitution"
        }
      ],
      opt_a2: [
        {
          label: "Retool European Factories",
          action: "Convert the Zwickau and Emden combustion assembly plants exclusively to MEB electric platforms.",
          risk: "Low Risk",
          command: "pr_intent: Retool Factories"
        },
        {
          label: "Establish Electrify America",
          action: "Commit $2 billion to build a massive, open-access public DC fast-charging network across the US.",
          risk: "Low Risk",
          command: "pr_intent: Electrify America"
        }
      ],
      opt_d1: [
        {
          label: "Suspend R&D Executives",
          action: "Place the chief of research and development on administrative leave while audits continue.",
          risk: "High Risk",
          command: "pr_intent: Suspend R&D Chief"
        },
        {
          label: "Publish Internal Audit Dates",
          action: "Announce that a forensic software firm has been hired to audit all engine control unit sub-systems.",
          risk: "High Risk",
          command: "pr_intent: Forensic Audit"
        }
      ],
      opt_d2: [
        {
          label: "Retain Emissions Experts",
          action: "Hire independent engineering faculties to run comparative road emissions assessments.",
          risk: "High Risk",
          command: "pr_intent: Hire Emissions Experts"
        },
        {
          label: "Sue Testing Laboratories",
          action: "Lodge formal complaints against the university labs that conducted the initial mobile emissions studies.",
          risk: "High Risk",
          command: "pr_intent: Sue Testing Labs"
        }
      ]
    },
    customPlaceholder: "Draft a clean-air technology transformation statement..."
  }
};

const DEFAULT_PR_DATA = PR_SCENARIOS_DATA.ghc_crisis;

const PRWorkspace = ({ scenario, incidentPhase, timeline, onCommand }) => {
  const [response, setResponse] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  // Dynamic PR scenario setup based on active scenario ID
  const scenarioId = scenario?.id || 'ghc_crisis';
  const prData = PR_SCENARIOS_DATA[scenarioId] || PR_SCENARIOS_DATA.ghc_crisis;

  // Branching states
  const [activeBranch, setActiveBranch] = useState(null); // 'apology' | 'defend' | null
  const [selectedPhase2, setSelectedPhase2] = useState(null); // 'opt_a1' | 'opt_a2' | 'opt_d1' | 'opt_d2' | null

  // Progressive game phases: 1 (Strategic Onboarding), 2 (Custom crisis statement), 3 (CNBC confrontation), 4 (Complete)
  const [currentPhase, setCurrentPhase] = useState(1);
  const [phase3Timer, setPhase3Timer] = useState(90);
  const [hasTriggeredTimeout, setHasTriggeredTimeout] = useState(false);

  // Timed Journalist Quick-Response Queue (used in Phase 3)
  const [journalistTimer, setJournalistTimer] = useState(45);
  const [currentJournalistQuestion, setCurrentJournalistQuestion] = useState(prData.initialQuestion);

  const [messages, setMessages] = useState([
    { type: 'system', text: 'PR COMMUNICATIONS TERMINAL ONBOARDED.' },
    { type: 'journalist', source: prData.initialQuestion.source, text: prData.initialQuestion.text }
  ]);
  
  const [sentiment, setSentiment] = useState({
    trust: 45,
    mediaHostility: 75,
    legalRisk: 30
  });

  // Floating Executive DMs Dock
  const [executiveDms, setExecutiveDms] = useState(prData.executiveDms);
  const [tweets, setTweets] = useState(prData.initialTweets);
  const [sponsorStatus, setSponsorStatus] = useState(prData.sponsorStatus);

  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Scenario swap listener - resets states
  useEffect(() => {
    const updatedData = PR_SCENARIOS_DATA[scenarioId] || PR_SCENARIOS_DATA.ghc_crisis;
    setExecutiveDms(updatedData.executiveDms);
    setTweets(updatedData.initialTweets);
    setSponsorStatus(updatedData.sponsorStatus);
    setCurrentJournalistQuestion(updatedData.initialQuestion);
    setMessages([
      { type: 'system', text: `PR COMMUNICATIONS ONBOARDED FOR: ${updatedData.title.toUpperCase()}` },
      { type: 'journalist', source: updatedData.initialQuestion.source, text: updatedData.initialQuestion.text }
    ]);
    setActiveBranch(null);
    setSelectedPhase2(null);
    setCurrentPhase(1);
    setPhase3Timer(90);
    setHasTriggeredTimeout(false);
    setJournalistTimer(45);
    setSentiment({
      trust: 45,
      mediaHostility: 75,
      legalRisk: 30
    });
  }, [scenarioId]);

  // Phase 3 countdown effect
  useEffect(() => {
    if (currentPhase !== 3 || hasTriggeredTimeout) return;
    const interval = setInterval(() => {
      setPhase3Timer(t => {
        if (t <= 1) {
          clearInterval(interval);
          handleTimeout();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentPhase, hasTriggeredTimeout]);

  const handleTimeout = async () => {
    setHasTriggeredTimeout(true);
    setIsEvaluating(true);
    setMessages(prev => [
      ...prev,
      { type: 'official', source: 'CNBC Live Broadcast', text: '[MEDIA BLACKOUT] Spokesperson failed to deliver the statement in time. "NO COMMENT" has been recorded.' }
    ]);
    
    if (onCommand) {
      const result = await onCommand("pr_custom: no comment");
      
      setSentiment({
        trust: Math.max(5, sentiment.trust - 25),
        mediaHostility: 100,
        legalRisk: sentiment.legalRisk
      });
      
      setMessages(prev => [
        ...prev,
        { type: 'system', text: '[CNBC INTRUSION] CNBC: "Syn5ergy CEO has gone completely dark under direct question. Public panic increases."' }
      ]);
    }
    
    setIsEvaluating(false);
    setCurrentPhase(4);
  };

  // Periodic Outrage Social Ticker Updates for Chaos Pacing
  useEffect(() => {
    const handleTicker = setInterval(() => {
      const handles = ['@crisis_watcher', '@brand_analyst', '@news_wire', '@public_advocate', '@industry_insider'];
      const topics = prData.tickerTweets || DEFAULT_PR_DATA.tickerTweets;
      
      const randomIdx = Math.floor(Math.random() * handles.length);
      const newTweet = {
        handle: handles[randomIdx],
        text: topics[randomIdx % topics.length],
        likes: Math.floor(Math.random() * 500) + 100,
        retweets: Math.floor(Math.random() * 200) + 50
      };
      
      setTweets(t => [newTweet, ...t.slice(0, 5)]);
    }, 9000);

    return () => clearInterval(handleTicker);
  }, [scenarioId, prData]);

  // Predefined intents selected dynamically based on branching activeBranch state
  const getPredefinedIntents = () => {
    if (currentPhase === 1) {
      // Phase 1 choice
      return [
        { ...prData.phase1.apology, id: 'apology' },
        { ...prData.phase1.defend, id: 'defend' }
      ];
    } else if (currentPhase === 2) {
      // Return phase 2 intents as informational points to guide custom drafting
      return activeBranch === 'apology'
        ? prData.phase2.apology.map((x, i) => ({ ...x, id: `opt_a${i+1}` }))
        : prData.phase2.defend.map((x, i) => ({ ...x, id: `opt_d${i+1}` }));
    } else {
      // Phase 3 choices
      const phase2Sel = selectedPhase2 || (activeBranch === 'apology' ? 'opt_a1' : 'opt_d1');
      return prData.phase3[phase2Sel] || [];
    }
  };

  const predefinedIntents = getPredefinedIntents();

  const handleSend = async (intent = null) => {
    let cmd = "";
    let displayText = "";
    let isPhase1Apology = false;
    let isPhase1Defend = false;

    if (intent) {
      cmd = intent.command;
      displayText = `[OFFICIAL BRAND DECISION: ${intent.label}] — ${intent.action}`;
      
      if (currentPhase === 1) {
        if (intent.id === 'apology') {
          isPhase1Apology = true;
          setActiveBranch('apology');
        } else {
          isPhase1Defend = true;
          setActiveBranch('defend');
        }
        setCurrentPhase(2);
      } else if (currentPhase === 3) {
        // Complete the crisis playbook!
        setCurrentPhase(4);
      }
    } else {
      displayText = `[CUSTOM PRESS RELEASE] ${response.trim()}`;
      cmd = `pr_custom: ${response.trim()}`;
      
      if (currentPhase === 2) {
        // Transition custom statement to Phase 3
        if (activeBranch === 'apology') {
          setSelectedPhase2('opt_a1');
        } else {
          setSelectedPhase2('opt_d1');
        }
        setCurrentPhase(3);
        setPhase3Timer(90); // Reset timer
      } else if (currentPhase === 3) {
        // Complete Phase 3 custom statement
        setCurrentPhase(4);
      }
    }

    if (!cmd) return;
    
    setIsEvaluating(true);
    setMessages(prev => [...prev, { type: 'official', source: 'VP Brand Relations', text: displayText }]);
    setResponse('');

    setMessages(prev => [...prev, { type: 'system', text: 'EVALUATING BRAND CRISIS IMPACT...' }]);

    if (onCommand) {
      const result = await onCommand(cmd);
      
      setMessages(prev => {
        const filtered = prev.filter(m => m.text !== 'EVALUATING BRAND CRISIS IMPACT...');
        return [...filtered, { type: 'system', text: `[COMMUNICATION DISTRIBUTED] Feedback received.` }];
      });
      
      // Update sentiment indices based on choices
      const isApo = cmd.includes('Apologize') || cmd.includes('Reassure') || cmd.includes('Recall') || cmd.includes('Fund') || cmd.includes('Confess') || cmd.includes('Diversity') || cmd.includes('EV') || anyApologyKeyword(cmd);
      
      if (isApo) {
        setSentiment(s => ({
          trust: Math.min(100, s.trust + 20),
          mediaHostility: Math.max(0, s.mediaHostility - 15),
          legalRisk: Math.min(100, s.legalRisk + 25)
        }));
        setSponsorStatus('STABILIZING: Stakeholders appreciate the transparency. Outrage cooling down.');
      } else {
        setSentiment(s => ({
          trust: Math.max(0, s.trust - 20),
          mediaHostility: Math.min(100, s.mediaHostility + 20),
          legalRisk: Math.max(0, s.legalRisk - 10)
        }));
        setSponsorStatus('CRITICAL ESCALATION: Continued pushback triggers protests and sponsor freezes.');
      }
      
      setTimeout(() => {
        setIsEvaluating(false);
        if (currentPhase < 3) {
          setJournalistTimer(45); // Reset journalist timer on active response
        }
        if (result && result.terminal_output) {
          const lines = result.terminal_output.split("\n");
          const reporterLine = lines[0];
          const advisorLine = lines.length > 1 ? lines[1] : null;

          setMessages(prev => [...prev, { type: 'journalist', source: currentJournalistQuestion.source, text: reporterLine }]);
          
          if (advisorLine) {
            setTimeout(() => {
              setMessages(prev => [...prev, { type: 'system', text: advisorLine }]);
            }, 1000);
          }
        } else {
          setMessages(prev => [...prev, { type: 'journalist', source: 'Associated Press', text: "Will you guarantee that executive metrics will prioritize safety going forward?" }]);
        }
      }, 1500);
    }
  };

  const anyApologyKeyword = (cmd) => {
    const c = cmd.toLowerCase();
    return ["apologize", "apology", "sorry", "regret", "remorse", "contrite", "responsibility", "mistake", "error"].some(w => c.includes(w));
  };

  return (
    <div className="flex w-full h-full gap-3 text-slate-300 font-sans p-2 overflow-hidden relative bg-[#09080e]">
      
      {/* Left Column: Viral Social Outrage Ticker */}
      <div className="w-[28%] bg-[#0c0a12] border border-purple-950/40 rounded-2xl flex flex-col overflow-hidden relative">
        <div className="bg-[#120f1c] border-b border-purple-950/40 px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Globe className="text-purple-400 animate-spin" size={14} />
            <span className="font-bold text-xs uppercase tracking-wider text-purple-300 font-mono">
              SOCIAL OUTRAGE FEED
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-red-950/50 text-[9px] text-red-400 border border-red-900/40 font-mono font-semibold">
            VIRAL LIVE
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 scrollbar-ops">
          {tweets.map((tw, i) => (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              key={i} 
              className="p-3 rounded-xl border border-purple-950/20 bg-[#120d1c]/60 shadow-sm relative overflow-hidden"
            >
              <div className="flex items-center justify-between text-[9px] text-slate-400 select-none">
                <span className="font-bold text-purple-300 font-mono">{tw.handle}</span>
                <span className="text-red-400">🔥 viral threat</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-300 mt-1.5 font-sans">
                {tw.text}
              </p>
              <div className="flex gap-4 mt-2 text-[9px] text-slate-500 font-mono select-none">
                <span>🔄 {tw.retweets} RTs</span>
                <span>❤️ {tw.likes} Likes</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Center Column: progressive gameplay */}
      {currentPhase === 4 ? (
        <div className="flex-1 bg-[#0c0a12] border border-purple-950/40 rounded-2xl p-6 flex flex-col justify-center items-center text-center space-y-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-4 rounded-full bg-purple-950/20 border border-purple-500/30 text-purple-400"
          >
            <ShieldAlert size={48} className="animate-pulse" />
          </motion.div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-mono uppercase">Crisis Playbook Complete</h2>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            The public relations response has been successfully cataloged. All statements have been broadcast to regional news agencies and sponsor channels.
          </p>
          <div className="grid grid-cols-3 gap-4 w-full max-w-md bg-[#120d1c] border border-purple-950/60 p-4 rounded-xl">
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Public Trust</div>
              <div className="text-lg font-bold text-purple-400 mt-1">{sentiment.trust}%</div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Outrage Index</div>
              <div className="text-lg font-bold text-pink-500 mt-1">{sentiment.mediaHostility}%</div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Legal Risk</div>
              <div className="text-lg font-bold text-indigo-400 mt-1">{sentiment.legalRisk}%</div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 italic">
            Click the "Generate Postmortem" option in your active desktop suite to view the communications audit.
          </p>
        </div>
      ) : (
        <div className="flex-1 bg-[#0c0a12] border border-purple-950/40 rounded-2xl overflow-hidden flex flex-col relative">
          {/* Sponsor Warning Banner */}
          <div className="bg-purple-950/25 border-b border-purple-900/40 px-4 py-2 flex items-center justify-between shrink-0 select-none">
            <div className="flex items-center gap-2 text-xs font-mono text-purple-300">
              <Building size={14} className="text-purple-400 animate-pulse" />
              <marquee className="text-[10px] uppercase font-bold tracking-wider text-purple-200 w-80">
                {sponsorStatus}
              </marquee>
            </div>
            {/* Timed Press Briefing / CNBC countdown */}
            {currentPhase === 3 ? (
              <div className="flex items-center gap-2 text-[10px] font-mono text-red-400 animate-pulse">
                <ShieldAlert size={12} className="text-red-500 animate-bounce" />
                <span>CNBC LIVE DEBATE: </span>
                <span className="font-bold px-1.5 py-0.5 rounded bg-red-950/70 border border-red-500">
                  {phase3Timer}s
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                <Clock size={12} className="text-purple-400" />
                <span>BRIEFING TIMEOUT: </span>
                <span className="font-bold px-1.5 py-0.5 rounded bg-purple-950/40 text-purple-300 border border-purple-900/30">
                  {journalistTimer}s
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-ops">
            
            {/* CNBC Confrontation Banner */}
            {currentPhase === 3 && (
              <div className="p-3.5 bg-red-950/20 border border-red-500/30 rounded-xl relative overflow-hidden flex flex-col space-y-1">
                <div className="absolute top-0 right-0 p-1 bg-red-600 text-white font-mono text-[8px] font-bold uppercase tracking-widest rounded-bl-lg animate-pulse">
                  🔴 LIVE broadcast
                </div>
                <div className="text-[10px] font-mono text-red-400 font-bold flex items-center gap-1.5 uppercase">
                  <span>CNBC PRESS CONFRONTATION INTRUSION</span>
                </div>
                <div className="text-xs text-slate-200 leading-relaxed font-sans mt-1">
                  "CNBC requesting final spokesperson remarks live. Outrage levels critical. Failure to state in time triggers severe media blackout."
                </div>
                <div className="text-[10px] text-slate-400 italic mt-2">
                  ℹ️ Click one of the quick tactical rebuttals below or draft custom details.
                </div>
              </div>
            )}

            {/* Active Reporter Question Tracker */}
            <div className="p-3 bg-purple-950/10 border border-purple-900/30 rounded-xl">
              <div className="flex justify-between items-center text-[10px] font-mono text-purple-400 font-bold mb-1.5 select-none">
                <span>UNANSWERED PRESS SCENARIO BRIEFING</span>
                <span className="text-red-400 tracking-wider">AWAITING DECISION</span>
              </div>
              <div className="text-xs text-slate-200 font-sans leading-relaxed">
                <span className="font-bold text-purple-300 font-mono">[{currentJournalistQuestion.source}]</span>: {currentJournalistQuestion.text}
              </div>
              <div className="w-full bg-[#161224] h-1.5 rounded-full overflow-hidden mt-3 border border-purple-950">
                <motion.div 
                  className="h-full bg-purple-500" 
                  initial={{ width: '100%' }}
                  animate={{ width: `${(currentPhase === 3 ? phase3Timer / 90 : journalistTimer / 45) * 100}%` }}
                  transition={{ duration: 1, ease: 'linear' }}
                />
              </div>
            </div>

            {/* Dialog Log */}
            <div className="border border-purple-950/30 rounded-xl bg-black/40 p-3 space-y-3 h-48 overflow-y-auto scrollbar-ops">
              <div className="text-[9px] text-slate-600 uppercase tracking-widest font-mono border-b border-purple-950/30 pb-1.5 select-none">
                Press Release Timeline Log
              </div>
              {messages.map((msg, i) => (
                <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} key={i} className={`p-2.5 rounded-lg border ${
                  msg.type === 'system' ? 'bg-[#120d1c]/60 border-purple-950/30 text-purple-400/60 text-[10px] font-mono' :
                  msg.type === 'official' ? 'bg-purple-950/30 border-purple-500/30 text-purple-200' :
                  'bg-slate-900/60 border-slate-800 text-slate-300'
                }`}>
                  {msg.source && <div className={`text-[10px] font-bold mb-0.5 font-mono ${msg.type === 'official' ? 'text-purple-400' : 'text-slate-400'}`}>{msg.source}</div>}
                  <div className="text-xs leading-relaxed font-sans">{msg.text}</div>
                </motion.div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Phase 2: Legal Advisory tips */}
            {currentPhase === 2 && (
              <div className="p-3.5 bg-yellow-950/20 border border-yellow-800/30 rounded-xl space-y-2">
                <div className="text-[9px] font-mono text-yellow-400 uppercase font-bold tracking-wider">
                  ⚠️ Legal Counsel Advisory / Strategic Guidelines
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-300 list-disc list-inside">
                  {predefinedIntents.map((intent, idx) => (
                    <li key={idx}>
                      <span className="font-bold text-yellow-500 font-mono">{intent.label}</span>: {intent.action}
                    </li>
                  ))}
                </ul>
                <div className="text-[10px] text-slate-400 italic">
                  ℹ️ Use the custom input box below to draft your crisis response statement incorporating these strategic details.
                </div>
              </div>
            )}

            {/* Strategic Choices Buttons */}
            {currentPhase !== 2 && (
              <div className="space-y-2 select-none">
                <div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold flex justify-between items-center">
                  <span>
                    {currentPhase === 1 ? "Phase 1: Choose Core Direction" : "Phase 3: CNBC Quick Tactical Rebuttals"}
                  </span>
                  <span className="text-purple-400 text-[8px] border border-purple-900/50 bg-purple-950/20 px-1.5 py-0.5 rounded font-mono">
                    {currentPhase === 1 ? "ONBOARDING PREDEFINED" : "TACTICAL QUICK REBUTTALS"}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {predefinedIntents.map((intent, idx) => (
                    <button 
                      key={idx}
                      disabled={isEvaluating}
                      onClick={() => handleSend(intent)}
                      className="p-3 bg-[#110e1a] hover:bg-[#161224] border border-purple-950 hover:border-purple-800 rounded-xl text-left transition-all group disabled:opacity-40"
                    >
                      <div className="font-bold text-slate-200 text-[11px] font-mono group-hover:text-purple-400 transition-colors flex items-center justify-between">
                        <span>{intent.label}</span>
                        <span className="text-[8px] bg-purple-950/60 text-purple-400 px-1.5 py-0.5 rounded border border-purple-900/30">{intent.risk}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-sans line-clamp-2 leading-relaxed">
                        {intent.action}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Composer (only rendered in Phase 2 or Phase 3) */}
            {currentPhase !== 1 && (
              <div className="pt-2">
                <div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold mb-2 select-none">
                  {currentPhase === 2 ? "Draft Custom Crisis Statement (Phase 2)" : "Draft Custom Response to CNBC (Phase 3)"}
                </div>
                <div className="relative">
                  <textarea 
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    disabled={isEvaluating}
                    placeholder={prData.customPlaceholder}
                    className="w-full bg-[#110e1b] border border-purple-950 rounded-xl p-3 text-xs resize-none h-20 focus:outline-none focus:border-purple-800 transition-all font-sans focus:ring-0 text-slate-200 placeholder-purple-900"
                  />
                  <button 
                    onClick={() => handleSend()}
                    disabled={!response.trim() || isEvaluating}
                    className="absolute bottom-3 right-3 p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg disabled:opacity-40 transition-all hover:scale-105"
                  >
                    <Send size={12} />
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Right Column: Sentiment & Interactive Executive DMs */}
      <div className="w-[300px] bg-[#0c0a12] border border-purple-950/40 rounded-2xl flex flex-col overflow-hidden relative select-none">
        <div className="bg-[#120f1c] border-b border-purple-950/40 px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <TrendingDown className="text-purple-400" size={14} />
            <span className="font-bold text-xs uppercase tracking-wider text-purple-300 font-mono">
              REPUTATION INDEX
            </span>
          </div>
        </div>
        
        <div className="p-4 space-y-4 flex-1 flex flex-col justify-between overflow-hidden">
          {/* Sentiment bars */}
          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between items-end mb-1 font-mono text-[9px]">
                <span className="font-bold text-slate-400 uppercase">Public Trust</span>
                <span className={`font-bold text-xs ${sentiment.trust < 30 ? 'text-red-400' : 'text-purple-400'}`}>{sentiment.trust}%</span>
              </div>
              <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden border border-purple-950/40">
                 <div className="h-full bg-gradient-to-r from-purple-600 to-fuchsia-400 transition-all duration-300" style={{ width: `${sentiment.trust}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end mb-1 font-mono text-[9px]">
                <span className="font-bold text-slate-400 uppercase">🔥 Public Outrage Index</span>
                <span className={`font-bold text-xs ${sentiment.mediaHostility > 70 ? 'text-red-400' : 'text-amber-400'}`}>{sentiment.mediaHostility}%</span>
              </div>
              <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden border border-purple-950/40">
                 <div className="h-full bg-gradient-to-r from-purple-600 to-pink-500 transition-all duration-300" style={{ width: `${sentiment.mediaHostility}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end mb-1 font-mono text-[9px]">
                <span className="font-bold text-slate-400 uppercase">Legal Risk Index</span>
                <span className="font-bold text-xs text-purple-400">{sentiment.legalRisk}%</span>
              </div>
              <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden border border-purple-950/40">
                 <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-300" style={{ width: `${sentiment.legalRisk}%` }} />
              </div>
            </div>
          </div>

          {/* Interactive DMs scroll */}
          <div className="flex-1 flex flex-col justify-end overflow-hidden pt-4 border-t border-purple-950/30">
            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-slate-500 font-mono font-bold mb-2">
              <Users size={10} className="text-purple-400" /> Active Executive Chats
            </div>
            <div className="space-y-2 overflow-y-auto max-h-48 pr-1 scrollbar-ops">
              {executiveDms.map((dm, i) => (
                <div key={i} className="bg-[#120d1c] p-2 rounded-lg border border-purple-950/60 font-sans text-[11px] leading-relaxed">
                  <div className="flex justify-between items-center text-[9px] font-mono text-purple-300 mb-0.5 font-bold">
                    <span>{dm.sender}</span>
                    <span className="text-[8px] text-slate-500 font-normal">{dm.time}</span>
                  </div>
                  <span className="text-slate-300">{dm.text}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};

export default PRWorkspace;
