-- Align live website copy with the Hyderabad-first service catalog.

update site_settings set
  tagline = 'Hyderabad-focused support. Available across India.',
  topbar_label = 'Hyderabad-focused PF, ESI and employer compliance support',
  founder_bio = 'Kamal Shukla founded Employee EPF Care to help employees, employers and HR teams understand EPFO, employee PF, private PF trusts, ESI, income tax, TDS, NPS, payroll and employer compliance. Hyderabad is our primary service market, with consultancy support available across India. We explain options and help people prepare for official processes; we do not replace government authorities or promise a particular outcome.',
  about_heading = 'Complete professional support for employees & employers.',
  about_body = 'Employee EPF Care is an independent consultancy founded by Kamal Shukla. We assist individual employees, employers, HR teams and corporate organisations with EPFO and employee PF, private PF trusts, ESI, income tax and TDS, NPS, payroll and statutory compliance questions. Hyderabad is our primary market because many of our customers are based there; our services are available across India. We explain processes, help organise questions and documentation and point out when an official authority or qualified professional must make the decision. We are not a government office and are not an authorised partner of EPFO, ESIC, any employer, or any private PF trust.',
  mission = 'To provide clear, professional assistance so employees, employers and HR teams can understand their compliance options and take an informed next step.',
  vision = 'To be a trusted independent consultancy for Hyderabad customers and organisations across India.',
  why_connect = 'Connect with us for PF claims, corrections, transfers, rejected cases, private trust questions, ESI, tax and TDS, payroll, or employer compliance. Hyderabad is our primary market and we support enquiries from across India. You stay in control of your own government login; we never ask for passwords or OTPs.',
  why_points = 'Hyderabad-focused service with support available across India\nSeparate assistance for employees, employers, HR teams and corporate organisations\nEPFO, employee PF, private trust, ESI, tax, TDS, NPS, payroll and statutory compliance guidance\nA written enquiry with a reference number\nAn independent consultancy — not a government portal or authorised partner',
  footer_blurb = 'Hyderabad-focused independent consultancy for EPFO, PF, ESI, tax, payroll and employer compliance, with services across India.',
  hero_kicker = 'Hyderabad-focused · PAN India service',
  hero_heading = 'Complete Professional Support for Employees & Employers.',
  hero_sub = 'Professional assistance for EPFO, PF, private PF trusts, ESI, income tax, TDS, NPS, payroll and employer compliance. Hyderabad is our primary market; support is available across India. We explain options, not guarantee official outcomes.',
  cta_secondary = 'Send an Enquiry',
  banner_title = 'Need help with a PF or compliance issue?',
  seo_title = 'PF Consultant in Hyderabad | EPF, ESI & Employer Services',
  seo_description = 'Employee EPF Care provides Hyderabad-focused PF withdrawal, transfer, delinking, claim rejection, private trust, ESI and employer compliance assistance, with services available across India.',
  whatsapp_message = 'Hello, I would like to speak with Employee EPF Care about a PF or compliance question.',
  updated_at = now()
where id = 1;

update services set
  body = 'PF withdrawal options depend on the reason, service history, KYC status and the employer’s role. We help employees understand final PF withdrawal (Form 19), pension withdrawal benefit (Form 10C), monthly pension (Form 10D) and eligible advances (Form 31), along with common rejection and documentation questions. Rules and forms can change. We help you identify details to verify before applying through the official channel. We do not guarantee settlement or quote a timeline we cannot control. Hyderabad is our primary market; enquiries are welcome from across India.',
  seo_title = 'PF Withdrawal Services Hyderabad | Forms 19, 10C, 10D & 31',
  seo_description = 'PF withdrawal assistance in Hyderabad for Forms 19, 10C, 10D and 31, with enquiries accepted across India. No guaranteed claim settlement.',
  updated_at = now()
where slug = 'pf-withdrawal-assistance';

update services set
  body = 'When you join a new establishment covered by EPF, an earlier member balance may be transferred to the new member ID through the applicable official process, commonly associated with Form 13. The transfer depends on matching details such as UAN, KYC and joining and exit dates recorded by both employers. We help you understand transfer status, rejection remarks, Annexure K questions and which employer or member record may need review. Hyderabad is our primary market, with support enquiries accepted across India. We do not transfer funds ourselves.',
  seo_title = 'PF Transfer Consultant Hyderabad | Form 13 & Transfer Help',
  seo_description = 'PF transfer consultant in Hyderabad for Form 13, employer date mismatches, transfer rejections and service history questions. Available across India.',
  updated_at = now()
where slug = 'pf-transfer-assistance';

update services set
  body = 'Some employers operate exempted provident fund trusts. The trust rules and employer process can affect trust PF withdrawal, trust-to-EPFO or EPFO-to-trust transfer, transfer rejection, settlement, service history and contribution questions. We can explain Annexure K and the usual records members may need to ask the trust or HR about. Employees from Wipro, Adecco, HCL, TCS, Shriram Finance, IndusInd Bank, Raymond, TeamLease and other private-trust employers may contact us to understand their situation. These names are included only to help identify the type of query. We are not affiliated with or authorised by those employers or their trusts. Hyderabad is our primary market; enquiries are welcome across India.',
  seo_title = 'Private PF Trust Services Hyderabad | Wipro, Adecco & More',
  seo_description = 'Independent private PF trust assistance in Hyderabad for withdrawals, transfers, Annexure K, rejections and service history. Not affiliated with any named employer.',
  updated_at = now()
where slug = 'private-pf-trust-consultancy';

update services set
  body = 'We help employers understand ESI establishment registration and compliance and help employees with ESI registration, IP number questions, portal issues, documents and process information. Employer support can cover monthly contribution and filing workflows and the records that need to be maintained. Coverage, contribution rules, wage limits and benefits depend on current ESIC requirements and the establishment’s circumstances. Hyderabad is our primary market; enquiries are welcome from across India. We are not ESIC and cannot decide eligibility or claims.',
  seo_title = 'ESI Consultant Hyderabad | Employer & Employee Assistance',
  seo_description = 'ESI consultant in Hyderabad for employer and employee registration, IP number, contribution, portal and compliance questions. Independent assistance, not ESIC.',
  updated_at = now()
where slug = 'esi-consultancy';

update services set
  body = 'Our income-tax and TDS assistance can cover income tax return (ITR) filing questions, Form 15G and Form 15H process guidance, TDS refund assistance, Form 16, PAN-related service questions, income-tax notices and refunds, AIS and Form 26AS reconciliation questions and TDS on PF withdrawal. We help employees and employers organise the information and identify the correct filing or review path. Tax positions depend on the facts and current law; matters requiring a chartered accountant or tax lawyer should be handled by a qualified professional. Hyderabad is our primary market, with enquiries accepted across India.',
  seo_title = 'Income Tax & ITR Assistance Hyderabad | TDS & Form 16',
  seo_description = 'Income-tax and ITR assistance in Hyderabad for Form 16, TDS, AIS, Form 26AS, PF withdrawal tax, notices and refund questions.',
  updated_at = now()
where slug = 'income-tax-consultancy';

update services set
  body = 'TDS assistance can include employer deposit and return workflows, challan and PAN mismatches, Form 16 support, TDS refund questions, Form 15G/Form 15H process information and TDS matters connected with PF withdrawal. We help payroll and finance teams identify which record or official channel may need attention. We do not log in to a tax portal with your credentials, promise a refund, or guarantee that a default will be waived. Hyderabad is our primary market and enquiries are welcome across India.',
  seo_title = 'TDS Services Hyderabad | Form 16, Refund & PF Withdrawal',
  seo_description = 'TDS assistance in Hyderabad for Form 16, refund, Form 15G/15H process, challan and PF withdrawal TDS questions.',
  updated_at = now()
where slug = 'tds-consultancy';

update services set
  body = 'Payroll support can cover payroll processing workflows, salary slip preparation, employee onboarding and exit records, full and final settlement calculations, salary and payroll calculations, employee documentation, leave and attendance records, bonus and arrears calculations and coordination with PF, ESI and TDS requirements. We help employers and HR teams map a consistent process; we do not move salaries or collect employee bank details through this website. Hyderabad is our primary market, with support enquiries accepted across India.',
  seo_title = 'HR & Payroll Services Hyderabad | Salary, F&F & Compliance',
  seo_description = 'Hyderabad HR and payroll assistance for salary slips, onboarding, exit, full and final settlements, leave, attendance, bonus and statutory coordination.',
  updated_at = now()
where slug = 'payroll-management';

update services set
  seo_title = 'PF & ESI Employer Services Hyderabad | Registration & ECR',
  seo_description = 'Hyderabad PF and ESI employer assistance for establishment registration, ECR challans, employee updates, DSC, portal issues and compliance documentation.',
  updated_at = now()
where slug = 'employer-compliance';

update services set
  seo_title = 'Labour & HR Compliance Consultancy Hyderabad',
  seo_description = 'Hyderabad-focused HR compliance assistance for PF, ESI, payroll, employee records, statutory calendars and labour documentation.',
  updated_at = now()
where slug = 'hr-compliance-consultancy';

update audiences set
  summary = 'Hyderabad employees and people across India who need help understanding PF, pension, ESI, tax, or service-history questions.',
  body = 'You might be changing jobs, waiting on a withdrawal, resolving a rejected claim, or staring at a KYC status you do not recognise. We help you understand the request and the information it usually needs. Hyderabad is our primary market and we accept enquiries from across India. You keep your own login. Bring a description of the problem, not your password.'
where slug = 'employees';

update audiences set
  summary = 'Hyderabad and pan-India establishments seeking practical PF, ESI, TDS, payroll and statutory compliance assistance.',
  body = 'Coverage, deposits and returns should agree with the way you pay people. We help founders and finance leads review registration, ECR and contribution workflows, employee joining and exit records, payroll and statutory calendars. Hyderabad is our primary market; we also support organisations in other Indian cities. Filings stay on your official logins.'
where slug = 'employers';
