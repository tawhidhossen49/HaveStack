-- ===========================================================================
--  Redesign content, November 2026
--  Run once in the Supabase SQL editor. It writes the new homepage wording
--  into the tables the page is repainted from, so the live site and the
--  admin panel show the redesign rather than the old text.
--
--  What it changes:
--    * section headings for How we work, Services, Maintenance, Products,
--      Who we build for, Origin, and a new FAQ section
--    * the five steps, eight services, the wall of businesses, eight FAQ
--      answers and the honest
--      maintenance lists
--    * hides the Delivery and Standards sections (moved into the Terms)
--    * hides First Principles from the partners row
--    * sets the contact email to havestack@gmail.com
--  Nothing is deleted except the old items of the four sections it rewrites.
-- ===========================================================================
begin;
update site_sections set label='How we work', nav_label='How we work', kicker='How we work', heading='From first meeting to delivery.', intro='Five steps, the same for every project. Nothing is built until you have approved the documents.', note='', item_noun='step' where key='about';
update site_sections set label='Services', nav_label='Services', kicker='', heading='What we build.', intro='Tailored software for businesses and institutions, AI-native from the start.', item_noun='service' where key='services';
update site_sections set heading='Maintenance after launch.', intro='A system does not end at launch. HaveStack maintains the systems it builds.' where key='maintenance';
update site_sections set heading='Software we build ourselves.', intro='Pre-built products developed in house.' where key='products';
update site_sections set intro='Named with their agreement.' where key='work';
update site_sections set intro='Organisations and institutions that work alongside HaveStack.' where key='partners';
update site_sections set label='Who we build for', nav_label='Industries', heading='Who we build for.', intro='Anyone with a project and a budget, in any industry. If you can describe it, we can build it.', item_noun='business' where key='sectors';
update site_sections set label='Origin', nav_label='', in_nav=false, kicker='Origin', heading='Founded in 2026.', intro='HaveStack Technologies was founded in 2026 in Dhaka, Bangladesh, to build websites and software for businesses of every kind. Its parent company is Amaze Consortium.', note='' where key='clients';
-- 'book' was Start with a meeting; the homepage now closes on Join our team,
-- which is edited from Admin, Join our team rather than from Page sections.
update site_sections set visible=false, in_nav=false where key in ('process','standards','book');
insert into site_sections (key,label,nav_label,kicker,heading,intro,note,item_noun,sort,visible,in_nav)
values ('faq','FAQ','FAQ','','Questions, answered.','','','question',105,true,true)
on conflict (key) do update set heading=excluded.heading, label=excluded.label, nav_label=excluded.nav_label, item_noun=excluded.item_noun, sort=excluded.sort;

delete from section_items where section_key in ('about','services','clients','faq','sectors');
insert into section_items (section_key,item_key,icon,title,body,bullets,link,image,meta,sort) values
('about','','i-step-meet','Introductory meeting','We meet, listen and learn what your organisation does and what the system has to do.','{}','','assets/step-meet.jpg','',10),
('about','','i-step-par','Project Analysis Report','We study the project and write a PAR: what it needs, how it can be built and what it involves.','{}','','assets/step-par.jpg','',20),
('about','','i-step-docs','Documents sent','We send you the scope, timeline and cost in writing, based on the PAR, for your approval.','{}','','assets/step-docs.jpg','',30),
('about','','i-step-agree','Second meeting','Once you approve the documents, we meet again to settle every detail and finalise the project.','{}','','assets/step-agree.jpg','',40),
('about','','i-step-build','Execution','We build in stages against the approved scope and hand over the finished system.','{}','','assets/step-build.jpg','',50),
('services','web','','Websites and web apps','Company websites, online stores and web applications for any business, designed and built to fit what you do.',array['Company websites','Landing pages','Web apps','Portals'],'','assets/svc-web.jpg','web',5),
('services','erp','','Enterprise resource planning','One system for finance, procurement, inventory and payroll, built around how your organisation already works.',array['Finance','Procurement','Inventory','Payroll'],'','assets/svc-erp.jpg','erp',10),
('services','lms','','Learning management systems','Courses, assessment and records for schools, training bodies and companies.',array['Courses','Assessment','Certificates','Records'],'','assets/svc-lms.jpg','lms',20),
('services','crm','','Customer relationship management','Leads, clients and every conversation with them in one place, shared across your team.',array['Leads','Pipeline','Follow ups','Reports'],'','assets/svc-crm.jpg','crm',30),
('services','shop','','E-commerce platforms','Online stores with catalogue, orders, payments and stock, built for your business rather than from a template.',array['Catalogue','Orders','Payments','Stock'],'','assets/svc-shop.jpg','shop',40),
('services','panel','','Managerial and admin panels','Dashboards and control panels that let your team see and run the business from one screen.',array['Dashboards','Roles','Approvals','Reports'],'','assets/svc-panel.jpg','panel',50),
('services','auto','','Business automation','Repetitive work taken off your team: approvals, notifications, documents and data moving between systems.',array['Workflows','Notifications','Documents','Integrations'],'','assets/svc-auto.jpg','auto',60),
('services','ai','','AI-native software','AI built into the system where it helps: search, summaries, assistants and smarter automation.',array['Assistants','Search','Summaries','Automation'],'','assets/svc-ai.jpg','ai',70),
('faq','','','What does HaveStack build?','Websites and custom software for any business: websites and web apps, ERP, LMS, CRM, e-commerce platforms, managerial and admin panels, business automation and other tailored systems. We also build our own products.','{}','','','',10),
('faq','','','Do you only work with certain industries?','No. We build for anyone, in any industry, from a small shop to a large institution. If the project is defined and the budget is agreed, we can build it.','{}','','','',20),
('faq','','','How does a project start?','With an introductory meeting. Request one through this site and tell us what you need.','{}','','','',30),
('faq','','','What is a PAR?','A Project Analysis Report. After the first meeting we study the project and write down what it needs, how it can be built and what it involves. The documents you receive are based on it.','{}','','','',40),
('faq','','','How much does a project cost?','It depends on the scope. Cost, payment terms and milestones are agreed in writing before any paid work starts. We do not publish a price list.','{}','','','',50),
('faq','','','Do you maintain systems after launch?','Yes. Maintenance is a separate agreement, and what it covers is set out in writing for each project.','{}','','','',60),
('faq','','','Who owns the finished software?','Ownership is set in the project agreement. Under our standard terms, the intellectual property in work made for you passes to you on final payment.','{}','','','',70),
('faq','','','Is HaveStack a registered company?','Not yet. HaveStack Technologies is an Amaze Consortium company and intends to register. Our Terms of Service explain what that means for an agreement.','{}','','','',80);

insert into section_items (section_key,item_key,icon,title,body,bullets,link,image,meta,sort) values
('sectors','','','Clinics and hospitals','','{}','','','',10),
('sectors','','','Schools and colleges','','{}','','','',20),
('sectors','','','Coaching centres','','{}','','','',30),
('sectors','','','Universities','','{}','','','',40),
('sectors','','','Restaurants and cafes','','{}','','','',50),
('sectors','','','Bakeries','','{}','','','',60),
('sectors','','','Hotels','','{}','','','',70),
('sectors','','','Travel agencies','','{}','','','',80),
('sectors','','','Online shops','','{}','','','',90),
('sectors','','','Retail stores','','{}','','','',100),
('sectors','','','Supermarkets','','{}','','','',110),
('sectors','','','Garment factories','','{}','','','',120),
('sectors','','','Manufacturing','','{}','','','',130),
('sectors','','','Logistics and courier','','{}','','','',140),
('sectors','','','Import and export','','{}','','','',150),
('sectors','','','Real estate','','{}','','','',160),
('sectors','','','Construction','','{}','','','',170),
('sectors','','','Banks and NBFIs','','{}','','','',180),
('sectors','','','Insurance','','{}','','','',190),
('sectors','','','Microfinance','','{}','','','',200),
('sectors','','','NGOs and charities','','{}','','','',210),
('sectors','','','Government offices','','{}','','','',220),
('sectors','','','Law firms','','{}','','','',230),
('sectors','','','Accounting firms','','{}','','','',240),
('sectors','','','Consultancies','','{}','','','',250),
('sectors','','','Startups','','{}','','','',260),
('sectors','','','Agencies','','{}','','','',270),
('sectors','','','Gyms and fitness','','{}','','','',280),
('sectors','','','Salons and spas','','{}','','','',290),
('sectors','','','Pharmacies','','{}','','','',300),
('sectors','','','Diagnostic centres','','{}','','','',310),
('sectors','','','Agriculture','','{}','','','',320),
('sectors','','','Media and publishing','','{}','','','',330),
('sectors','','','Events','','{}','','','',340),
('sectors','','','Personal brands','','{}','','','',350);

-- remember each photo as the one it shipped with, so Images can always undo a replacement
update section_items set image_default = image where image_default = '' and image <> '';

update section_items set bullets=array['Model versions pinned, upgrades tested first','Output checked against an agreed test set','Usage and spend monitored','A fallback when a provider fails','Knowledge sources kept current'] where section_key='maintenance' and title='AI and language models';
update section_items set bullets=array['Backups and restore tests','Slow queries traced and fixed','Migrations with a rollback plan','Replication and failover checks','Storage growth watched'] where section_key='maintenance' and title='Databases';
update section_items set bullets=array['Dependency and security updates','Certificates and domains renewed','Uptime and error alerts','Capacity reviewed against real load','Logs kept for an agreed period'] where section_key='maintenance' and title='Backend and infrastructure';
update section_items set bullets=array['Response times agreed in writing','Incidents written up','Releases announced in advance','Written reports','Access reviews'] where section_key='maintenance' and title='Response and reporting';

update organisations set published=false where name='First Principles';
update site_settings set value='havestack@gmail.com' where key='contact_email';
commit;
