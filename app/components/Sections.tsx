// The page, in order. Every word comes from D1 (app/lib/source.ts).
import { Picture } from "capsomer/react/picture";
import { ButtonLink } from "capsomer/react/link";
import { pictureProps } from "@dustinedwards/site-runtime/image";
import { type LibraryPhoto, type Photos } from "~/lib/media/images";
import type { Content, Row } from "~/lib/source";
import { Arrow } from "./Chrome";

/** The whole page, as the route and Carrel's preview both draw it. */
export function HomeSections({ content, photos }: { content: Content; photos: Photos }) {
  const {
    profile,
    education,
    positions,
    teaching,
    training,
    publications,
    awards,
    service,
    contact,
  } = content;
  return (
    <>
      <Intro
        profile={profile}
        photo={profile.images.about}
        library={photos.about}
        cta={contact.heading}
      />
      <RowsSection id="education" section={education} />
      <RowsSection id="positions" section={positions} tint />
      <RowsSection id="teaching" section={teaching} />
      <RowsSection id="training" section={training} tint />
      <Publications section={publications} />
      <RowsSection id="awards" section={awards} tint />
      <RowsSection id="service" section={service} />
      <Contact section={contact} email={profile.email} />
    </>
  );
}

function LibraryPicture({ photo }: { photo: LibraryPhoto }) {
  const picture = pictureProps(photo, { alt: photo.alt, focus: photo.focus });
  return <Picture picture={picture} />;
}

function Intro({
  profile,
  photo,
  library,
  cta,
}: {
  profile: Content["profile"];
  photo: string;
  library?: LibraryPhoto;
  cta: string;
}) {
  return (
    <section className="intro" id="top">
      <div className="cap-page intro-grid">
        <div className="intro-text">
          <h1>{profile.name}</h1>
          <p className="intro-role">
            {profile.office}, {profile.employer}
            <br />
            {profile.credential}
          </p>
          <ButtonLink className="intro-cta" size="lg" variant="primary" href="#contact">
            {cta}
            <Arrow />
          </ButtonLink>
        </div>
        {(library || photo) && (
          <div className="intro-photo">
            {library ? (
              <LibraryPicture photo={library} />
            ) : (
              <img src={photo} alt={profile.name} decoding="async" />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Neighbouring entries at the same place read as one: the place is written once, beside all their dates. */
function groupRows(rows: Row[]): Row[][] {
  const groups: Row[][] = [];
  for (const row of rows) {
    const last = groups.at(-1);
    if (last && last[0].place === row.place) last.push(row);
    else groups.push([row]);
  }
  return groups;
}

function RowsSection({
  id,
  section,
  tint = false,
}: {
  id: string;
  section: { heading: string; rows: Row[] };
  tint?: boolean;
}) {
  return (
    <section className={tint ? "cv tint" : "cv"} id={id}>
      <div className="cap-page">
        <h2>{section.heading}</h2>
        <ul className="cv-list">
          {groupRows(section.rows).map((group) => (
            <li className="cv-row" key={group.map((r) => r.when + r.title).join("|")}>
              <div className="cv-when">
                {group.map((r) => (
                  <span key={r.when + r.title}>{r.when}</span>
                ))}
              </div>
              <div className="cv-title">
                {group.map((r) => (
                  <b key={r.when + r.title}>{r.title}</b>
                ))}
              </div>
              <p className="cv-place">{group[0].place}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Publications({ section }: { section: Content["publications"] }) {
  return (
    <section className="cv" id="publications">
      <div className="cap-page">
        <h2>{section.heading}</h2>
        <ol className="cv-pubs">
          {section.paragraphs.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Contact({ section, email }: { section: Content["contact"]; email: string }) {
  return (
    <section className="contact" id="contact">
      <div className="cap-page">
        <h2>{section.heading}</h2>
        <ButtonLink className="intro-cta" size="lg" href={`mailto:${email}`}>
          {email}
          <Arrow />
        </ButtonLink>
      </div>
    </section>
  );
}
