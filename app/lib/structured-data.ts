// The page's schema.org JSON-LD. Her husband's details are data about him, not her copy, so they are not in D1.
import { thing, website } from "@drdustinedwards/site-helpers/schema";
import { SITE_URL } from "./site";
import type { Content } from "./source";

export function structuredData(profile: Content["profile"]) {
  const person = thing("Person", {
    name: profile.name,
    jobTitle: profile.office,
    url: SITE_URL,
    // new URL, not Prelum absoluteUrl, which would leave a space or an accent unencoded.
    image: profile.images.about ? new URL(profile.images.about, SITE_URL).href : undefined,
    worksFor: { "@type": "Organization", name: profile.employer },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Baylor College of Medicine" },
      { "@type": "CollegeOrUniversity", name: "Arizona State University" },
    ],
    homeLocation: { "@type": "Place", name: "Bluff Dale, Texas" },
    spouse: {
      "@type": "Person",
      name: "Dustin Edwards",
      honorificPrefix: "Dr.",
      jobTitle: "Professor and Department Head of Biological Sciences",
      url: "https://dustinedwards.info",
      worksFor: {
        "@type": "CollegeOrUniversity",
        name: "Tarleton State University",
        url: "https://www.tarleton.edu",
      },
      sameAs: [
        "https://faculty.tarleton.edu/dcedwards/",
        "https://orcid.org/0000-0001-6409-8041",
        "https://scholar.google.com/citations?user=lfzCCXwAAAAJ&hl=en",
        "https://seaphages.org/faculty/318/",
        "https://pubmed.ncbi.nlm.nih.gov/?term=Edwards+D&cauthor_id=40724203",
      ],
    },
  });
  return [person, website({ origin: SITE_URL, name: profile.name })];
}
