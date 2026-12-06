-- Julie's site becomes her CV (2026-12-06). Nothing is dropped.
-- contract: the profile, contact and site rows are rewritten for the CV page (Dustin, 2026-12-06); each is kept first as a revision and in archived_sections, so one UPDATE puts it back.
-- Before it overwrites the profile, contact and site rows it keeps each as a revision (Carrel's history shows them,
-- and a revision can be restored) and in archived_sections. The old priorities, about and experience rows stay in
-- `sections` untouched; the page and Carrel's list read only the sections source.ts names, so they are inert.
CREATE TABLE archived_sections (
  id TEXT PRIMARY KEY NOT NULL,
  published TEXT NOT NULL,
  archived_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  reason TEXT NOT NULL
);
INSERT INTO archived_sections (id, published, reason)
  SELECT id, published, 'school board campaign page, replaced by the CV page' FROM sections
  WHERE id IN ('profile', 'contact', 'site', 'priorities', 'about', 'experience');
INSERT INTO section_revisions (section_id, published, draft, change_id)
  SELECT id, published, draft, 'cv-redesign' FROM sections WHERE id IN ('profile', 'contact', 'site');
UPDATE sections SET published = '---
name: "Julie Edwards"
office: "Director of Publication Services"
employer: "BioScience Writers"
credential: "M.S., Molecular Virology and Microbiology"
description: "Julie Edwards is Director of Publication Services at BioScience Writers. She has an M.S. in molecular virology and microbiology from Baylor College of Medicine. This page is her CV."
summary: "Director of Publication Services at BioScience Writers. M.S. in molecular virology and microbiology. CV, publications and contact."
email: "email@julieedwards.info"
images: {"about":"/media/uploads/2026/11/julie-edwards-bluff-dale-profile-a78445bc.jpg","portrait":"","flyer":""}
---
', draft = NULL, published_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = 'profile';
UPDATE sections SET published = '---
heading: "Contact"
---
', draft = NULL, published_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = 'contact';
UPDATE sections SET published = '---
nav: [{"label":"Education","href":"#education"},{"label":"Positions","href":"#positions"},{"label":"Publications","href":"#publications"},{"label":"Contact","href":"#contact"}]
resourceLinks: []
analyticsNote: ""
notFound: {"title":"Page not found","body":"Nothing is at this address.","cta":"Go to the home page"}
---
', draft = NULL, published_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = 'site';
INSERT INTO sections (id, published) VALUES ('education', '---
heading: "Education"
---
## 2005 | M.S., Molecular Virology and Microbiology

Baylor College of Medicine, Houston, Texas. Advisor: Susan Marriott, Ph.D.

## 2000 | B.S., Microbiology and Psychology

Arizona State University, Tempe, Arizona
');
INSERT INTO sections (id, published) VALUES ('positions', '---
heading: "Positions"
---
## 2022 to present | Director of Publication Services

BioScience Writers, Houston, Texas

## 2021 to 2022 | Client Services Consultant

BioScience Writers, Houston, Texas

## 2020 to 2021 | Contract Editor

BioScience Writers, Houston, Texas

## 2017 to 2021 | Adjunct Instructor

Department of Biological Sciences, Tarleton State University, Stephenville, Texas

## 2008 to 2014 | Flow Cytometry Specialist

Laboratory of Immunology, NIAID, National Institutes of Health, Bethesda, Maryland (Medical Science and Computing, 2010 to 2014; Lockheed Martin, 2008 to 2010)

## 2006 to 2008 | Research Assistant II

Molecular Hematology and Therapy, MD Anderson Cancer Center, Houston, Texas

## 2001 to 2005 | Graduate Research Associate

Molecular Virology and Microbiology, Baylor College of Medicine, Houston, Texas

## 1995 to 2000 | Undergraduate Student Program, Yucca Mountain Project

Los Alamos National Laboratory, New Mexico (summers 1995, 1996, 2000)
');
INSERT INTO sections (id, published) VALUES ('teaching', '---
heading: "Courses taught"
---
## 2020 to 2021 | BIOL 1406: Biology for Science Majors

Tarleton State University, Stephenville, Texas

## 2018 to 2021 | BIOL 2300: Cell Biology

Tarleton State University, Stephenville, Texas

## 2017 to 2018 | BIOL 2420: Microbiology for Non-Science Majors (lab section)

Tarleton State University, Stephenville, Texas
');
INSERT INTO sections (id, published) VALUES ('training', '---
heading: "Professional development"
---
## 2020 | Fundamentals of High-Impact Scientific Writing

BioScience Writers

## 2020 | Tarleton Training Course for Online Faculty

Tarleton State University

## 2020 | HHMI SEA-GENES Training

Howard Hughes Medical Institute

## 2018 | HHMI Genome Annotation Workshop

Winthrop University, Rock Hill, South Carolina

## 2008 | BD FACSAria Operator Course

BD, San Jose, California

## 2004 to 2006 | HHMI Science Education Leadership Fellows Program (SELF)

Baylor College of Medicine, Houston, Texas
');
INSERT INTO sections (id, published) VALUES ('publications', '---
heading: "Publications"
---
Miller T, Bachhofer D, Cooper A, Doty J, Katuri J, Musgrave J, Palumbo A, Spann H, Stone A, Emmert K, Edwards J, Meik J, Pierce J, Edwards D. 2019. Complete Genome Sequence of Cluster O Mycobacterium smegmatis Bacteriophage Ryadel. Microbiol Resour Announc. 8:e01594-18.

Stewart B, Adams M, Fuentes M, Hanson L, Sandoval E, Tovar M, Trautman C, Willis B, Emmert K, Edwards J, Meik J, Pierce J, Edwards D. 2018. Complete Genome Sequence of Cluster A1 Mycobacterium smegmatis Bacteriophage Arlo. Microbiol Resour Announc. 7:e01242-18.

Yu F, Sharma S, Edwards J, Feigenbaum L, Zhu J. 2015. Dynamic expression of transcription factors T-bet and GATA-3 by regulatory T cells maintains immunotolerance. Nat Immunol. 16(2):197-206.

Konopleva M, Milella M, Ruvolo P, Watt JC, Ricciardi MR, Korchin B, McQueen T, Bornmann W, Tsao T, Bergamo P, Mak DH, Chen W, McCubrey J, Tafuri A, Andreeff M. 2012. MEK inhibition enhances ABT-737-induced leukemia cell apoptosis via prevention of ERK-activated MCL-1 induction and modulation of MCL-1/BIM complex. Leukemia 26(4):778-87.

Ruvolo PP, Zhou L, Watt JC, Ruvolo VR, Burks JK, Jiffar T, Kornblau S, Konopleva M, Andreeff M. 2011. Targeting PKC-mediated signal transduction pathways using enzastaurin to promote apoptosis in acute myeloid leukemia-derived cell lines and blast cells. J Cell Biochem 112(6):1696-707.

Tsao T, Kornblau S, Safe S, Watt JC, Ruvolo V, Chen W, Qiu Y, Coombes KR, Ju Z, Abdelrahim M, Schober W, Ling X, Kardassis D, Meyer C, Schimmer A, Kantarjian H, Andreeff M, Konopleva M. 2010. Role of peroxisome proliferator-activated receptor-gamma and its coactivator DRIP205 in cellular responses to CDDO (RTA-401) in acute myelogenous leukemia. Cancer Res. 70(12): 4949-60.

Samudio IJ, Duvvuri S, Clise-Dwyer K, Watt JC, Mak D, Kantarjian H, Yang D, Ruvolo V, Borthakur G. 2010. Activation of p53 signaling by MI-63 induces apoptosis in acute myeloid leukemia cells. Leuk Lymphoma 51(5): 911-9.

Xu, Y, Tabe, Y, Jin, L, Watt, J, McQueen, T, Ohsaka, A, Andreeff, M, and Konopleva, M. 2008. TGF-beta receptor kinase inhibitor LY2109761 reverses the anti-apoptotic effects of TGF-beta1 in myelo-monocytic leukaemic cells co-cultured with stromal cells. Brit. J. Haematology 142: 192-201.

Nica AF, Tsao CC, Watt JC, Jiffar T, Kurinna S, Jurasz P, Konopleva M, Andreeff M, Radomski MW, and Ruvolo PP. 2008. Ceramide promotes apoptosis in chronic myelogenous leukemia-derived K562 cells by a mechanism involving caspase-8 and JNK. Cell Cycle 7: 3362-3370.

Konopleva M, Watt J, Contractor R, Tsao T, Harris D, Estrov Z, Bornmann W, Kantarjian H, Viallet J, Samudio I, and Andreeff M. 2008. Mechanisms of antileukemic activity of the novel Bcl-2 homology domain-3 mimetic GX15-070 (obatoclax). Cancer Res. 68: 3413-3420.

Tabe Y, Konopleva M, Kondo Y, Contractor R, Tsao T, Konoplev S, Shi Y, Ling X, Watt JC, Tsutsumi-Ishii Y, Ohsaka A, Nagaoka I, Issa JP, Kogan SC, and Andreef, M. 2007. PPARgamma-active triterpenoid CDDO enhances ATRA-induced differentiation in APL. Cancer Biol. & Therapy 6: 1967-1977.

Koschmieder S, D''Alò F, Radomska H, Schöneich C, Chang JS, Konopleva M, Kobayashi S, Levantini E, Suh N, Di Ruscio A, Voso MT, Watt JC, Santhanam R, Sargin B, Kantarjian H, Andreeff M, Sporn MB, Perrotti D, Berdel WE, Müller-Tidow C, Serve H, and Tenen DG. 2007. CDDO induces granulocytic differentiation of myeloid leukemic blasts through translational up-regulation of p42 CCAAT enhancer binding protein alpha. Blood 110: 3695-3705.

Konopleva M, Contractor R, Tsao T, Samudio I, Ruvolo PP, Kitado S, Deng X, Zhai D, Shi YX, Sneed T, Vernhaegen M, Soengas M, Ruvolo VR, McQueen T, Schober WD, Watt JC, Jiffar T, Ling X, Marini FC, Harris D, Dietrich M, Estrov Z, McCubrey J, May WS, Reed JC, and Andreeff M. 2006. Mechanisms of apoptosis sensitivity and resistance to the BH3 mimetic ABT-737 in acute myeloid leukemia. Cancer Cell 10: 375-388.

Watt JC, and Marriott SJ. 2006. De-regulation of the cell cycle by human T cell leukemia virus type I: mechanisms and effects. Progress in Virus Research. Nova Biomedical Books: New York.

Moore L, Venkatachalam S, Vogel H, Watt JC, Wu CL, Steinman H, Jones SN, and Donehower LA. 2003. Cooperativity of p19(ARF), Mdm2, and p53 in murine tumorigenesis. Oncogene 22: 7831-7837.

Gatza ML, Watt JC, and Marriott SJ. 2003. Cellular transformation by the HTLV-I Tax protein, a jack-of-all-trades. Oncogene 22: 5141-5149.
');
INSERT INTO sections (id, published) VALUES ('awards', '---
heading: "Awards and fellowships"
---
## 2002 to 2004 | Molecular Virology Training Grant (NIH) Trainee, T32-CA09197

Houston, Texas
');
INSERT INTO sections (id, published) VALUES ('service', '---
heading: "Service"
---
## 2026 to present | Volunteer

Happy Kats, Granbury, Texas

## 2022 to 2026 | Trustee, Bluff Dale Independent School District (secretary, 2024 to 2026)

Bluff Dale, Texas

## 2017 to 2021 | Committee Chair, Mountain Lakes Community Garden

Mountain Lakes, Bluff Dale, Texas

## 2017 to 2021 | Committee Chair, Mountain Lakes Kid''s Club

Mountain Lakes, Bluff Dale, Texas

## 2005 to 2006 | Board of Directors

Friends of BARC (Bureau of Animal Regulation and Care), Houston, Texas

## 2003 to 2008 | Volunteer

Friends of BARC (Bureau of Animal Regulation and Care), Houston, Texas

## 1997 to 2000 | Volunteer, Outpatient Rehabilitation

Banner Desert Medical Center, Mesa, Arizona
');
