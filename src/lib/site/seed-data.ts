import { defaultProcess } from "./format";

const baseDisclaimer =
  "This is independent consultancy guidance. It is not legal, tax, or government advice, and it is not a promise that any claim, transfer, or filing will be accepted.";

export const settingsSeed = {
  brandName: "Employee EPF Care India",
  tagline: "Consult · Support · Grow",
  topbarLabel: "Trusted consultancy for PF, EPF, ESI and employer compliance",
  founderName: "Kamal Shukla",
  founderRole: "Founder",
  founderBio:
    "Kamal Shukla founded Employee EPF Care India to help employees, employers, and HR teams understand provident fund, ESI, payroll, and compliance questions. The practice explains options and helps people prepare for official processes. It does not replace EPFO, ESIC, or the Income Tax Department, and it does not promise a particular outcome.",
  founderPhoto: "",
  founderLinkedin: "",
  founderFacebook: "",
  founderYoutube: "",
  founderInstagram: "",
  aboutHeading: "Building trust. Delivering clear guidance.",
  aboutBody:
    "Employee EPF Care India is a consultancy for people and organisations across India who need help understanding PF, ESI, payroll, and employer compliance. We explain the process, the documents usually required, and the questions worth asking before you file anything on a government portal. We are an independent practice. We are not a government office and we are not an authorised partner of EPFO or any employer.",
  mission:
    "To explain compliance in plain language so employees, employers, and HR teams can take the next step with fewer surprises.",
  vision:
    "To be a trusted, independent consultancy for PF, ESI, payroll, and employer compliance across India.",
  valuesText:
    "Clarity before action\nCare with the information you choose to share\nIndependence from government departments and employers\nNo invented success rates or guarantees\nStraight answers when a matter is outside our scope",
  approach:
    "We start with your question, identify which authority or employer process it belongs to, and tell you what we can and cannot do. If a matter needs a practising advocate, chartered accountant, or the official portal itself, we say so.",
  whyConnect:
    "Connect with us when you want a person to walk through a PF, ESI, payroll, or compliance question before you act. You stay in control of your own government login. We never ask for portal passwords or OTPs.",
  whyPoints:
    "Guidance on PF, ESI, payroll, and employer compliance\nA service meant for individuals and organisations across India\nA written enquiry with a reference number\nPhone or WhatsApp contact once the consultancy publishes its numbers\nAn independent practice — not a government portal",
  process: defaultProcess,
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  mapQuery: "",
  hours: "",
  facebook: "",
  linkedin: "",
  youtube: "",
  instagram: "",
  footerBlurb:
    "Independent consultancy for PF, EPF, ESI, payroll, and employer compliance across India.",
  heroKicker: "Employee EPF Care India",
  heroHeading: "Your Trusted Partner for PF, EPF, ESI, Payroll & Employer Compliance.",
  heroSub:
    "Consultancy support for employees, employers, HR teams, and organisations across India. We explain options. We do not guarantee claims, refunds, or government decisions.",
  ctaPrimary: "Explore Our Services",
  ctaSecondary: "Contact Our Experts",
  bannerTitle: "Need a clear next step?",
  bannerBody:
    "Send an enquiry with your question. Do not include Aadhaar, PAN, UAN passwords, or OTPs.",
  seoTitle: "EPF Consultancy India | PF, ESI, Payroll & Employer Compliance",
  seoDescription:
    "Independent PF and EPF consultancy for employees, employers, and HR teams across India. Withdrawal guidance, transfer assistance, ESI, TDS, payroll, and employer compliance.",
  publicUrl: "",
  gaId: "",
  gscVerification: "",
  whatsappMessage:
    "Hello, I would like to speak with Employee EPF Care India about a compliance question.",
};

type Point = { title: string; body: string };
type Faq = { question: string; answer: string };

export type SeedService = {
  slug: string;
  title: string;
  icon: string;
  summary: string;
  body: string;
  eligibility: string;
  disclaimer: string;
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
  sort: number;
  benefits: Point[];
  steps: Point[];
  faqs: Faq[];
};

function service(partial: SeedService): SeedService {
  return partial;
}

export const servicesSeed: SeedService[] = [
  service({
    slug: "epfo-pf-consultancy",
    title: "EPFO & PF Consultancy",
    icon: "Users",
    summary: "Help understanding member and employer PF questions before you use the official portal.",
    body: "Provident fund questions rarely sit in one screen. A member may be unsure which establishment holds the balance, whether KYC is complete, or which request belongs on the member portal. An employer may need help reading a coverage or return question.\n\nWe explain the moving parts in plain language and help you prepare what the official process usually asks for. You submit requests on the government portal yourself, or through your employer, using your own login. We do not operate EPFO accounts and we do not claim an official tie-up with EPFO.",
    eligibility:
      "Employees with a UAN, employers covered by the EPF Act, and HR teams handling PF for their organisation.",
    disclaimer: baseDisclaimer,
    seoTitle: "EPFO & PF Consultancy in India",
    seoDescription:
      "Independent EPFO and PF consultancy for members and employers across India. Guidance only — not an official EPFO service.",
    featured: true,
    sort: 10,
    benefits: [
      { title: "A map of the question", body: "We separate member issues, employer issues, and items only the portal can confirm." },
      { title: "Document checklist", body: "You get a practical list of what is usually needed, without handing over identity proofs on this website." },
      { title: "No portal passwords", body: "You keep control of your UAN login, password, and OTP." },
    ],
    steps: [
      { title: "Share the question", body: "Tell us whether you are a member, employer, or HR contact, and which establishment is involved." },
      { title: "We review the context", body: "We identify the likely process and the facts that still need checking on the official portal." },
      { title: "You decide the next step", body: "You file, or ask your employer to file, only after you understand the options." },
    ],
    faqs: [
      { question: "Are you part of EPFO?", answer: "No. We are an independent consultancy. EPFO is the government organisation that administers the scheme." },
      { question: "Can you log in to my UAN?", answer: "No. Do not share your password or OTP with us or with anyone who contacts you claiming to be from this site." },
    ],
  }),
  service({
    slug: "pf-withdrawal-assistance",
    title: "Employee PF Withdrawal Assistance",
    icon: "Wallet",
    summary: "Guidance on how PF withdrawal requests are usually prepared and what can slow them down.",
    body: "A withdrawal request depends on the reason, the member’s service history, KYC status, and the employer’s role in the claim. Rules and forms change. What was true for a colleague last year may not match the current instruction on the portal.\n\nWe help you understand the difference between a full withdrawal and a partial withdrawal, and which details are worth verifying before you apply. We do not guarantee that a claim will be settled, and we do not quote a settlement timeline we cannot control.",
    eligibility: "EPF members who want to understand a withdrawal before they apply, and HR teams supporting them.",
    disclaimer: baseDisclaimer + " We do not guarantee withdrawal or claim settlement.",
    seoTitle: "PF Withdrawal Assistance | Independent Guidance",
    seoDescription:
      "Independent help understanding EPF withdrawal options in India. No guaranteed settlement and no collection of portal passwords.",
    featured: false,
    sort: 20,
    benefits: [
      { title: "Reason and route", body: "We help you tell a full withdrawal apart from advances that have their own conditions." },
      { title: "Common blockers", body: "KYC mismatch, date-of-exit gaps, and employer approval are frequent causes of delay." },
      { title: "Your login stays yours", body: "The claim is submitted from your own account or by your employer, not from ours." },
    ],
    steps: [
      { title: "Describe the reason", body: "Job change, unemployment, medical need, housing, or retirement — the reason changes the path." },
      { title: "Check readiness", body: "We look at whether KYC and exit details are the kind of items the portal usually validates." },
      { title: "Apply yourself", body: "You submit on the official portal after you are comfortable with the request." },
    ],
    faqs: [
      { question: "Will my claim be approved?", answer: "We cannot promise approval. EPFO, and sometimes the employer, decide the claim." },
      { question: "Should I send my bank statement here?", answer: "No. Do not upload identity or bank documents on this public form. We will tell you if a later, agreed channel is appropriate." },
    ],
  }),
  service({
    slug: "pf-transfer-assistance",
    title: "PF Transfer Assistance",
    icon: "ArrowLeftRight",
    summary: "Support for members moving a PF balance after joining another covered establishment.",
    body: "When you join a new establishment that is covered by EPF, the earlier member balance can often be transferred to the new member ID. The transfer depends on matching details: UAN, KYC, and the joining and exit dates recorded by both employers.\n\nWe help you see which side — previous employer, current employer, or the member — usually has to confirm a date, and what a failed transfer request often means. We do not transfer funds ourselves.",
    eligibility: "Members who have changed jobs, and HR teams closing or opening employment records.",
    disclaimer: baseDisclaimer,
    seoTitle: "PF Transfer Assistance after a Job Change",
    seoDescription:
      "Independent PF transfer guidance for members and HR teams in India. We explain the path. We do not move the funds ourselves.",
    featured: false,
    sort: 30,
    benefits: [
      { title: "Two-employer view", body: "Transfers stall when one establishment’s dates do not match the member’s account." },
      { title: "UAN continuity", body: "We explain why a single UAN matters and when a KYC correction comes before a transfer." },
      { title: "No fund handling", body: "Money moves only through the official mechanism, never through this consultancy." },
    ],
    steps: [
      { title: "List the establishments", body: "Names and approximate joining and exit months are enough to start." },
      { title: "Spot the mismatch", body: "We point to the field that most often blocks this kind of request." },
      { title: "Request the transfer", body: "You or your employer raise it on the portal." },
    ],
    faqs: [
      { question: "Can you transfer my PF today?", answer: "No. A transfer is an official request. We help you prepare and understand it." },
      { question: "What if my old employer does not respond?", answer: "We explain the usual reminders and the member-side options shown on the portal. We cannot compel an employer." },
    ],
  }),
  service({
    slug: "pf-kyc-uan-assistance",
    title: "PF KYC and UAN Assistance",
    icon: "BadgeCheck",
    summary: "Help reading UAN and KYC status so corrections happen in the right place.",
    body: "Most member services on the portal depend on a UAN and on KYC that the establishment has approved. A name that does not match the bank, or a date of birth that does not match the PAN record, can stop an otherwise simple request.\n\nWe help you understand what the status labels usually mean and who can correct them. Do not send Aadhaar, PAN, or OTP on the public enquiry form. We only need a description of the problem.",
    eligibility: "Members whose UAN or KYC is pending, mismatched, or newly allotted, and the HR teams who approve KYC.",
    disclaimer: baseDisclaimer,
    seoTitle: "PF KYC and UAN Assistance",
    seoDescription:
      "Independent help understanding UAN allotment and PF KYC corrections. Do not share identity numbers on the public form.",
    featured: false,
    sort: 40,
    benefits: [
      { title: "Status in plain words", body: "Pending, rejected, and approved mean different next steps." },
      { title: "Who can edit", body: "Some fields are member-led and some need the employer. We help you tell them apart." },
      { title: "Identity stays off this form", body: "Describe the mismatch. Do not paste the document number." },
    ],
    steps: [
      { title: "Say what failed", body: "For example: bank KYC rejected, or two UANs seem to exist." },
      { title: "We outline the correction", body: "You get the usual sequence, including where the employer has to act." },
      { title: "You update the portal", body: "Changes are made on the official account, by you or your HR team." },
    ],
    faqs: [
      { question: "Can I message you my Aadhaar number?", answer: "No. The public form is not a place for Aadhaar, PAN, or OTP." },
      { question: "Do you create UANs?", answer: "UAN allotment is done through the employer and EPFO. We explain that path." },
    ],
  }),
  service({
    slug: "pf-pension-eps-guidance",
    title: "PF Pension / EPS Guidance",
    icon: "Landmark",
    summary: "Orientation on Employees’ Pension Scheme questions, including what we cannot decide for you.",
    body: "Pension questions under the Employees’ Pension Scheme depend on service history, wages that were pensionable, and the member’s age and exit. Court decisions and EPFO circulars have changed how some options are discussed in public. A blog post or a forwarded message is not a determination of your pension.\n\nWe help you frame the question, list the service history that matters, and see whether you need the official pension portal, your employer, or a specialist. We do not calculate a guaranteed pension and we do not file pension claims on your behalf through this website.",
    eligibility: "Members asking about EPS eligibility, pension withdrawal benefit, or scheme certificates, and HR teams answering staff questions.",
    disclaimer: baseDisclaimer + " Pension amounts depend on official records and current rules.",
    seoTitle: "PF Pension and EPS Guidance",
    seoDescription:
      "Independent orientation on EPS and PF pension questions in India. Not a guaranteed pension calculation.",
    featured: false,
    sort: 50,
    benefits: [
      { title: "The right question", body: "Eligibility, scheme certificate, and withdrawal benefit are different requests." },
      { title: "Service history first", body: "Pension discussions fail when dates and wages were never recorded correctly." },
      { title: "No invented figures", body: "We will not quote a pension amount we cannot stand behind." },
    ],
    steps: [
      { title: "Share the situation", body: "Age band, whether you are still in service, and the question you were asked to solve." },
      { title: "Separate fact from rumour", body: "We flag items that only the pension passbook or employer records can confirm." },
      { title: "Choose a channel", body: "Member portal, employer, or a regulated professional if the matter needs one." },
    ],
    faqs: [
      { question: "Can you tell me my pension amount?", answer: "No. That figure comes from official records and the current formula, not from a website form." },
      { question: "Is higher pension still open for everyone?", answer: "Options have depended on specific windows and eligibility. We will not state that a window is open unless we are looking at the current official instruction with you." },
    ],
  }),
  service({
    slug: "private-pf-trust-consultancy",
    title: "Private PF Trust Consultancy",
    icon: "Building2",
    summary: "Independent help understanding exempted PF trusts. We are not affiliated with any employer.",
    body: "Some large employers run exempted provident fund trusts instead of maintaining the fund directly with EPFO. Rules of the trust, the trust deed, and the employer’s HR process decide how a withdrawal or transfer starts. The member still has to follow that employer’s route.\n\nPeople who have worked with organisations such as Wipro, Adecco, HCL, TCS, or Shriram Finance sometimes ask us how a private trust differs from an EPFO member account. We answer as an independent consultancy. We are not authorised by, partnered with, or speaking for those organisations or their trusts.\n\nWe can help you understand the questions to ask the trust or HR, and how a later transfer into an EPFO account is usually described. We cannot instruct a trust to release funds.",
    eligibility:
      "Employees and former employees of establishments with an exempted PF trust, and HR teams who want an outside explanation of the member journey.",
    disclaimer:
      "Independent consultancy only. Not affiliated with, authorised by, or a partner of Wipro, Adecco, HCL, TCS, Shriram Finance, or any other employer or PF trust. " +
      baseDisclaimer,
    seoTitle: "Private PF Trust Consultancy | Independent Guidance",
    seoDescription:
      "Independent help understanding exempted private PF trusts in India. Not an official service of any employer or trust.",
    featured: true,
    sort: 60,
    benefits: [
      { title: "Trust versus EPFO", body: "We explain why the HR desk, not the public member portal, is often the first stop." },
      { title: "Questions for HR", body: "You leave with a short list to send the trust or the employer, in your own words." },
      { title: "Clear non-affiliation", body: "We name employers only so members can recognise the situation, never as a partnership." },
    ],
    steps: [
      { title: "Name the context", body: "Tell us you are asking about a private trust. You do not need to send the trust statement on the public form." },
      { title: "Map the path", body: "We outline the usual member steps and where EPFO comes in only after the trust transfer." },
      { title: "You contact the trust", body: "The trust or employer remains the authority for their own fund." },
    ],
    faqs: [
      { question: "Are you the PF trust of my company?", answer: "No. We are not the trust, the employer, or their agent." },
      { question: "Can you force a trust to settle my account?", answer: "No. We can help you understand the request. The trust applies its own rules." },
    ],
  }),
  service({
    slug: "esi-consultancy",
    title: "ESI Consultancy",
    icon: "ShieldCheck",
    summary: "Guidance on Employees’ State Insurance coverage questions for establishments and insured persons.",
    body: "ESI applies to notified areas and to employees within the wage ceiling and establishment rules notified by ESIC. Those thresholds change. We will not treat an old figure as current.\n\nWe help employers and HR teams understand registration, contribution, and inspection questions at a practical level, and we help insured persons understand where to check entitlement. We are not ESIC and we do not decide claims.",
    eligibility: "Employers, HR teams, and insured persons with a coverage, contribution, or entitlement question.",
    disclaimer: baseDisclaimer + " Coverage depends on current ESIC notifications.",
    seoTitle: "ESI Consultancy for Employers and Insured Persons",
    seoDescription:
      "Independent ESI consultancy in India for coverage and contribution questions. Not an ESIC office.",
    featured: true,
    sort: 70,
    benefits: [
      { title: "Coverage questions", body: "We help you list what decides whether an establishment or a wage looks covered." },
      { title: "Contribution hygiene", body: "HR teams get a clear view of the records inspectors usually ask about." },
      { title: "Claims stay official", body: "Medical and cash benefits are decided by ESIC, not by this consultancy." },
    ],
    steps: [
      { title: "Employer or insured person", body: "The path is different. Tell us which one you are." },
      { title: "Locate the rule", body: "We point to the kind of notification or return that answers the question." },
      { title: "Act on the official system", body: "Registration and claims stay on ESIC’s own channels." },
    ],
    faqs: [
      { question: "What is the current wage ceiling?", answer: "We will look up the notified ceiling with you rather than print a number that may already have changed." },
      { question: "Can you register my factory with ESIC?", answer: "We can explain the registration path. The filing is done by the employer on the official portal." },
    ],
  }),
  service({
    slug: "income-tax-consultancy",
    title: "Income Tax Consultancy",
    icon: "Receipt",
    summary: "Practical orientation on employment income and compliance questions. Not a substitute for a chartered accountant’s opinion.",
    body: "Employment income, Form 16, and the choice between the tax regimes are frequent questions from both employees and payroll teams. The return itself is filed by the taxpayer, or by a person legally able to act for them.\n\nWe help you understand the question and the information a filing usually needs. Where a matter needs a chartered accountant’s signature or a legal opinion, we will say so instead of stretching this consultancy past its role.",
    eligibility: "Salaried employees and employers who want a plain-language view of a tax question before they file or appoint a practitioner.",
    disclaimer: baseDisclaimer + " This is not a chartered accountant’s opinion unless separately agreed in writing with a qualified person.",
    seoTitle: "Income Tax Consultancy for Employers and Employees",
    seoDescription:
      "Independent orientation on employment income tax questions in India. Not a guaranteed refund and not a substitute for a CA where one is required.",
    featured: true,
    sort: 80,
    benefits: [
      { title: "Form 16 in context", body: "We explain how payroll figures usually flow into the return." },
      { title: "Regime questions", body: "We describe the choice without promising which regime saves you money." },
      { title: "A clear handoff", body: "If you need a CA, we tell you early." },
    ],
    steps: [
      { title: "State the year and the issue", body: "A mismatch, a notice, or a payroll setup are different jobs." },
      { title: "List the papers", body: "You keep the documents. We discuss what they are for." },
      { title: "File through the right person", body: "You, your CA, or your employer’s payroll — not an anonymous web form." },
    ],
    faqs: [
      { question: "Can you guarantee a refund?", answer: "No. Refunds depend on tax already paid and on the return the department processes." },
      { question: "Will you file my return from this form?", answer: "No. The enquiry form only starts a conversation." },
    ],
  }),
  service({
    slug: "tds-consultancy",
    title: "TDS Consultancy",
    icon: "Calculator",
    summary: "Help for employers and deductors who want TDS obligations explained before a return or a notice.",
    body: "Tax deducted at source on salaries and on certain payments is an employer and deductor responsibility. Challans, returns, and Form 16 or Form 16A have their own calendars. A default can be a late deposit, a wrong PAN, or a return that does not match the challan.\n\nWe help payroll and finance teams see which of those problems they might be looking at. We do not log in to the income-tax portal with your credentials, and we do not promise that a default will be waived.",
    eligibility: "Employers, deductors, and finance teams with a TDS deposit, return, or certificate question.",
    disclaimer: baseDisclaimer,
    seoTitle: "TDS Consultancy for Employers and Deductors",
    seoDescription:
      "Independent TDS guidance for Indian employers and deductors. No portal passwords and no guaranteed waiver of defaults.",
    featured: false,
    sort: 90,
    benefits: [
      { title: "Deposit versus return", body: "A paid challan and a filed return are separate obligations." },
      { title: "Certificate questions", body: "We explain what employees usually need from Form 16 and when a correction belongs in the next return." },
      { title: "Credentials stay with you", body: "Traces and income-tax logins are not collected on this website." },
    ],
    steps: [
      { title: "Name the quarter", body: "Tell us the period and whether the worry is deposit, return, or certificate." },
      { title: "Trace the break", body: "We help you see which record should match which challan." },
      { title: "Correct on the official system", body: "Filings and corrections are made by the deductor." },
    ],
    faqs: [
      { question: "Can you remove a TDS default?", answer: "We can help you understand it. Waiver or correction is an official outcome, not something we can promise." },
      { question: "Do you need my TRACES password?", answer: "No." },
    ],
  }),
  service({
    slug: "payroll-management",
    title: "Payroll Management",
    icon: "Banknote",
    summary: "Support for payroll setups that have to stay consistent with PF, ESI, and TDS.",
    body: "Payroll is where wages, attendance, and statutory deductions meet. A clean payroll makes PF, ESI, and TDS less painful. A messy one creates the same error in three returns.\n\nWe help organisations review how earnings and deductions are described, what a monthly checklist can look like, and where HR and finance usually hand work to each other. We do not become your banker and we do not move salaries through this website.",
    eligibility: "Employers and HR or finance teams setting up or cleaning a payroll, including growing teams that have outgrown a spreadsheet.",
    disclaimer: baseDisclaimer,
    seoTitle: "Payroll Management Support for Indian Employers",
    seoDescription:
      "Independent payroll consultancy aligned with PF, ESI, and TDS. We do not process salaries on this website.",
    featured: true,
    sort: 100,
    benefits: [
      { title: "One wage definition", body: "PF, ESI, and income tax do not always use the same wage base. We help you see the differences." },
      { title: "A monthly rhythm", body: "Inputs, approvals, payment, and statutory deposits in an order your team can keep." },
      { title: "No salary handling", body: "Payments stay in your bank and payroll system." },
    ],
    steps: [
      { title: "Describe the team", body: "Headcount band, locations, and whether PF or ESI already applies." },
      { title: "Review the pay structure", body: "We look at how components are named, not at individual bank accounts." },
      { title: "Leave you with a checklist", body: "Your team runs the payroll. We stay available for the statutory questions." },
    ],
    faqs: [
      { question: "Do you run payroll software for us?", answer: "We advise on the process. Software access, if any, is agreed separately and is never requested on the public form." },
      { question: "Will you collect employee bank details?", answer: "No. Do not send bank details, PAN, or Aadhaar through the enquiry form." },
    ],
  }),
  service({
    slug: "employer-compliance",
    title: "Employer Compliance",
    icon: "ClipboardCheck",
    summary: "A practical view of employer registrations and returns across PF, ESI, and payroll taxes.",
    body: "An employer’s compliance calendar is a set of registrations, monthly deposits, returns, and records that have to agree with each other. New companies often discover PF or ESI only when the headcount or the location changes.\n\nWe help you see which registrations deserve a closer look and how to prepare for a routine notice without panic. We do not hold ourselves out as a government liaison office, and we do not guarantee that a department will close a notice.",
    eligibility: "Companies, partnerships, and other establishments, including founders handling compliance without a full HR department.",
    disclaimer: baseDisclaimer,
    seoTitle: "Employer Compliance Services in India",
    seoDescription:
      "Independent employer compliance support for PF, ESI, and payroll taxes. Guidance for Indian establishments — not a government liaison.",
    featured: true,
    sort: 110,
    benefits: [
      { title: "A calendar, not a pile", body: "We group deposits and returns so the month has an order." },
      { title: "Notice readiness", body: "You learn which records are usually asked for, before someone asks." },
      { title: "Honest scope", body: "If a notice needs an advocate or a CA, we say so." },
    ],
    steps: [
      { title: "List what is already registered", body: "PF, ESI, professional tax, and shops registrations vary by state." },
      { title: "Find the gaps", body: "We compare that list with how the establishment actually employs people." },
      { title: "Prioritise", body: "You decide what to file first. We do not file in your name from this website." },
    ],
    faqs: [
      { question: "Do you represent us before EPFO?", answer: "Only if a written engagement says so, and only within what the law allows. The website enquiry is not that engagement." },
      { question: "Can you guarantee there will be no penalty?", answer: "No." },
    ],
  }),
  service({
    slug: "hr-compliance-consultancy",
    title: "HR Compliance Consultancy",
    icon: "Briefcase",
    summary: "Support for HR teams who need labour and payroll compliance explained in the language of a workday.",
    body: "HR compliance is the overlap of appointment terms, registers, payroll, and the social-security schemes that apply to the workplace. It is also the questions employees ask HR every week about PF and ESI.\n\nWe help HR teams build answers they can stand behind, and a simple way to escalate anything that needs finance or a lawyer. We do not draft a full employee handbook on this website, and we do not claim that a template suits every state.",
    eligibility: "In-house HR teams, HR heads in multi-state companies, and founders who are still the HR department.",
    disclaimer: baseDisclaimer + " State labour rules differ. A general explanation is not a state-wise legal opinion.",
    seoTitle: "HR Compliance Consultancy",
    seoDescription:
      "Independent HR compliance support for Indian teams covering PF, ESI, and payroll questions employees actually ask.",
    featured: false,
    sort: 120,
    benefits: [
      { title: "Answers for employees", body: "A consistent way to explain PF and ESI without over-promising." },
      { title: "Hand-off rules", body: "HR knows which questions stay in HR and which go to finance or counsel." },
      { title: "Multi-state awareness", body: "We flag when a headcount in another state may change the registration picture." },
    ],
    steps: [
      { title: "Tell us the pressure", body: "A new state, a due inspection, or a stack of employee PF questions." },
      { title: "Sort the work", body: "We separate policy, payroll, and statutory filing." },
      { title: "Leave a routine", body: "Your team keeps the routine. We remain a place to ask the next hard question." },
    ],
    faqs: [
      { question: "Will you write our HR policy?", answer: "A full policy manual is a separate, scoped piece of work. It is not included in a website enquiry." },
      { question: "Do you advise on termination disputes?", answer: "Disputes that need a labour lawyer should go to one. We will not pretend otherwise." },
    ],
  }),
];

export const audiencesSeed = [
  {
    slug: "employees",
    title: "Individual Employees",
    summary: "Members who want a PF, pension, or ESI question explained before they click submit.",
    body: "You might be changing jobs, waiting on a withdrawal, or staring at a KYC status you do not recognise. We help you understand the request and the information it usually needs. You keep your own login. Bring a description of the problem, not your password.",
    points:
      "Withdrawal and transfer questions\nKYC and UAN confusion\nEPS and pension questions, without a made-up figure\nPrivate PF trust questions, with no claim that we represent your employer",
    sort: 10,
  },
  {
    slug: "employers",
    title: "Employers",
    summary: "Establishments that need PF, ESI, TDS, and payroll compliance described as a monthly practice.",
    body: "Coverage, deposits, and returns should agree with the way you pay people. We help founders and finance leads see what is already in place and what a new location or a higher headcount might change. Filings stay on your official logins.",
    points:
      "Registration questions for PF and ESI\nPayroll structures that have to meet more than one definition of wages\nTDS on salaries\nA calmer way to read a routine notice",
    sort: 20,
  },
  {
    slug: "hr",
    title: "HR Departments",
    summary: "HR teams who answer employee PF and ESI questions and still have a compliance calendar to run.",
    body: "HR is where an employee’s worry meets the company’s records. We help teams give answers that are accurate enough to be useful and modest enough to stay true. Where a state rule or a dispute needs a lawyer, we will mark that line.",
    points:
      "Employee questions on withdrawal, transfer, and KYC\nJoiner and exit data that later blocks a transfer\nCoordination with payroll and finance\nInspection readiness at a practical level",
    sort: 30,
  },
  {
    slug: "corporates",
    title: "Corporate Organisations",
    summary: "Multi-location organisations that want one explanation of how PF, ESI, and payroll fit together.",
    body: "A larger organisation often has a private trust question in one entity and a standard EPFO account in another. We help HR and finance describe those paths to employees without implying that we act for the trust or for EPFO. Engagement scope, if you want ongoing support, is agreed in writing after the first conversation.",
    points:
      "Group entities with different PF arrangements\nPrivate trust questions handled independently of the employer\nPayroll and TDS alignment\nA single place for HR to escalate a hard question",
    sort: 40,
  },
];

export const faqsSeed = [
  {
    category: "About this consultancy",
    question: "Are you an official EPFO or ESIC partner?",
    answer:
      "No. Employee EPF Care India is an independent consultancy founded by Kamal Shukla. We are not a government department and we are not an authorised partner of EPFO, ESIC, or the Income Tax Department.",
    sort: 10,
  },
  {
    category: "About this consultancy",
    question: "Do you guarantee claim settlement or a tax refund?",
    answer:
      "No. We explain options and help you prepare. Approval, settlement, and refunds are decided by the relevant authority. Anyone who promises a guaranteed PF withdrawal or tax refund is not speaking for this consultancy.",
    sort: 20,
  },
  {
    category: "Getting started",
    question: "What should I send in the enquiry form?",
    answer:
      "Your name, mobile number, the kind of customer you are, the service that fits, your state and city, and a short description of the question. Do not send Aadhaar, PAN, bank details, UAN passwords, EPFO passwords, or OTPs.",
    sort: 30,
  },
  {
    category: "Getting started",
    question: "How will you contact me?",
    answer:
      "On the phone, WhatsApp, or email you choose in the form, using the business numbers published on this site. If those numbers are not published yet, the consultancy still receives the enquiry in its dashboard and will use the contact method you selected once details are in place.",
    sort: 40,
  },
  {
    category: "EPF",
    question: "What is EPF and why does it matter?",
    answer:
      "The Employees’ Provident Fund is a statutory savings scheme for covered employees. Contributions and interest sit against a member account, usually reached through a UAN. It matters because withdrawals, transfers, and pension questions all depend on that record being accurate.",
    sort: 50,
  },
  {
    category: "EPF",
    question: "How can I transfer my PF when I change jobs?",
    answer:
      "Members of a covered establishment can usually request a transfer from the old member ID to the new one through the UAN portal, after KYC and employment dates line up. The previous or current employer may have to confirm dates. We can explain that path. We do not move the money ourselves.",
    sort: 60,
  },
  {
    category: "EPF",
    question: "What is a private PF trust?",
    answer:
      "Some employers are allowed to run an exempted provident fund trust. The trust, not the public EPFO member balance, may hold the money while you work there. We explain the difference independently. We do not represent those trusts or the employers that run them.",
    sort: 70,
  },
  {
    category: "ESI",
    question: "What is ESI and who may be covered?",
    answer:
      "Employees’ State Insurance is a social security scheme for covered employees in notified areas, subject to a wage ceiling and establishment rules notified by ESIC. Whether you are covered depends on those current rules, the establishment, and your wages. We will not quote an outdated ceiling as if it were permanent.",
    sort: 80,
  },
  {
    category: "Payroll",
    question: "Can you see my salary account from this form?",
    answer:
      "No. The form does not ask for bank accounts, and you should not add them. Payroll support, if you engage us, is about the structure and the statutory checklist, not about collecting staff credentials.",
    sort: 90,
  },
];

export const postsSeed = [
  {
    slug: "understanding-epf-withdrawal",
    title: "Understanding an EPF withdrawal before you apply",
    excerpt:
      "A withdrawal is not one button. The reason, your service history, and KYC each change what the portal asks for.",
    category: "EPF",
    tags: "EPF, withdrawal, UAN",
    seoTitle: "Understanding an EPF withdrawal before you apply",
    seoDescription:
      "A plain-language look at EPF withdrawal routes in India. Independent information, not a guarantee of settlement.",
    body: `## What a withdrawal actually is

The Employees’ Provident Fund is a retirement saving built from contributions during covered employment. A withdrawal is a request to take some or all of the member balance for a reason the scheme allows. The reason matters. Leaving a job, remaining unemployed, a medical need, and housing are not the same request, and they do not ask for the same facts.

## What usually has to be true first

The member needs a UAN, and the KYC that the establishment approved has to agree with the bank account that will receive the money. The date of leaving, if the request depends on it, has to be recorded. If the date is missing, the portal often waits for the employer. That wait is a records problem, not a sign that a consultant can force a payment.

## What this consultancy will not say

We will not tell you that a claim is guaranteed, and we will not quote a number of days in which EPFO will pay. Those outcomes are not ours to promise. We also will not ask for your password or OTP. If someone does, they are not acting for Employee EPF Care India.

## A sensible order

Read the current instruction on the member portal, check that your name and bank KYC match, confirm whether your employer must approve the exit, and only then raise the request. If you want that sequence explained against your situation, send an enquiry. Describe the situation. Leave the identity numbers out.`,
  },
  {
    slug: "pf-transfer-when-you-change-jobs",
    title: "PF transfer when you change jobs",
    excerpt:
      "Moving a balance to a new establishment is mostly a matching problem: one UAN, agreed dates, and KYC that is already approved.",
    category: "EPF",
    tags: "PF transfer, job change, UAN",
    seoTitle: "PF transfer when you change jobs",
    seoDescription:
      "How a PF transfer usually works after a job change in India, and why employer dates matter. Independent guidance.",
    body: `## One account, two establishments

When you join another establishment covered by the EPF scheme, the earlier balance can usually move to the new member ID. The UAN is meant to stay the same so the history has a single spine. A second UAN is a problem to correct, not a second savings account to celebrate.

## Why transfers stall

The request compares dates. If the previous employer never marked your exit, or the new employer’s joining date overlaps it, the transfer has nothing consistent to attach to. KYC that is still pending produces the same stall. Neither of those is solved by resubmitting the same request every evening.

## Private trusts are a different door

If the previous employer ran an exempted PF trust, the balance may not be sitting in the ordinary EPFO member view at all. The trust’s own process comes first. We are not that trust, and we are not appointed by employers who operate one. We can explain the questions to ask them.

## What to do

Confirm there is one UAN, ask HR which dates are on the record, and raise the transfer only when those dates tell one story. Bring us the story if you want it read with you. Do not bring the login.`,
  },
  {
    slug: "esi-at-a-glance",
    title: "ESI at a glance for employers and insured persons",
    excerpt:
      "Coverage depends on the area, the establishment, and a wage ceiling that ESIC can change. Here is how to think about it.",
    category: "ESI",
    tags: "ESI, ESIC, employer compliance",
    seoTitle: "ESI at a glance for employers and insured persons",
    seoDescription:
      "A careful introduction to ESI coverage in India for employers and insured persons. Not an ESIC circular.",
    body: `## The scheme in one paragraph

Employees’ State Insurance is a social security scheme. Covered employees and their employers contribute, and insured persons may receive medical and certain cash benefits under the rules. It is run by ESIC. This consultancy is not ESIC.

## Who should pause before assuming they are covered

Three questions decide most casual assumptions. Is the establishment in a notified area and of a kind the Act covers? Are the employee’s wages within the ceiling that is notified today, not the ceiling someone remembers from a training slide? Is the person an employee in the sense the scheme uses? If any answer is “we are not sure”, the honest step is to check the current notification rather than copy last year’s payroll code.

## Employers and insured persons need different help

An employer is usually asking about registration, contributions, and records. An insured person is usually asking whether a benefit exists and which counter or portal handles it. We can help either of you frame the question. We do not admit a claim and we do not register a factory from a website message.

## A note on numbers

Wage ceilings and contribution rates are published by ESIC and can be revised. This article deliberately does not freeze a figure that would become quietly wrong. When we work with you, we look at the current instruction.`,
  },
];

const reviewBanner =
  "Draft for the client and for legal review before publication. This page has not been reviewed by a lawyer. It is not legal advice.";

export const legalSeed = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    body: `${reviewBanner}

This policy describes the public website of Employee EPF Care India, an independent consultancy founded by Kamal Shukla.

## What the enquiry form collects

If you submit the form, we store your name, mobile number, email if you provide one, customer type, the service you selected, state, city, preferred contact method, your message, the page you started from, and any campaign parameters present in the link. We store a consent flag and a reference number.

## What we do not want

Do not send Aadhaar numbers, PAN, bank account numbers, UAN passwords, EPFO or ESIC passwords, OTPs, or copies of identity documents through the public form. If a message contains them, we may reject it.

## How it is used

Staff use the enquiry to respond to you and to keep an internal note of the conversation. Newsletter addresses, if you subscribe, are kept only for updates from this consultancy.

## How long it is kept

Enquiries remain until a staff member deletes them or until the consultancy adopts a written retention period. You may ask us to delete an enquiry by contacting the business on the details published on the contact page.

## Cookies and measurement

If the consultancy later adds an analytics identifier in the site settings, that service may set its own cookies. Until an identifier is saved, the site does not embed Google Analytics.

## Contact

Use the contact form. Add the word “privacy” in the message so the request is easy to see.`,
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    body: `${reviewBanner}

## The service

The website explains consultancy services offered by Employee EPF Care India. Reading it, or sending an enquiry, does not by itself create a professional engagement. An engagement, if any, is agreed separately in writing and may be declined.

## No guarantees

We do not guarantee PF withdrawals, transfers, pension amounts, ESI benefits, tax refunds, waiver of TDS defaults, or the outcome of any government or employer process.

## Your responsibilities

You must not send passwords, OTPs, or identity numbers through the public form. You are responsible for what you file on a government portal. Official rules change and override anything on this website.

## Acceptable use

Do not misuse the form to send spam, threats, or other people’s personal data.

## Liability

To the extent the law allows, the consultancy is not liable for decisions you take solely from these pages. Nothing here limits liability that the law does not allow to be limited.

## Law

These terms are intended to be read with the laws of India. They should be reviewed by the client’s own lawyer before they are treated as final.`,
  },
  {
    slug: "disclaimer",
    title: "Disclaimer",
    body: `${reviewBanner}

Employee EPF Care India is an independent consultancy. It is not the Employees’ Provident Fund Organisation, the Employees’ State Insurance Corporation, the Income Tax Department, or any other government body. It is not an official partner, agent, or authorised representative of those bodies.

Mentions of employers and private PF trusts, including organisations such as Wipro, Adecco, HCL, TCS, and Shriram Finance, are only to help readers recognise a situation. The consultancy is not affiliated with, endorsed by, or speaking for those organisations or their trusts.

Articles on this website are general information. They are not legal, tax, or investment advice, and they are not a recommendation to file a particular claim. Figures such as wage ceilings and contribution rates change. Do not rely on a remembered number.

Sending an enquiry does not create a client relationship and does not stop any official deadline from running.`,
  },
  {
    slug: "refund",
    title: "Refund Policy",
    body: `${reviewBanner}

This website does not take payments. There is no checkout, and an enquiry is free to send.

If you later engage the consultancy, any fee, scope, and refund term should be written into that engagement before work starts. Until such a term exists, do not send money to anyone who claims this website charged you.

If you believe you paid someone using this brand without a written engagement, contact the consultancy through the published contact details and do not share OTPs or banking passwords in that message.`,
  },
];
