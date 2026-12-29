import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "./dictionaries";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dictionary = getDictionary(lang);

  return (
    <main className="main">
      <p className="eyebrow">{dictionary.eyebrow}</p>
      <h1>{dictionary.heading}</h1>
      <p className="intro">{dictionary.introduction}</p>
    </main>
  );
}
