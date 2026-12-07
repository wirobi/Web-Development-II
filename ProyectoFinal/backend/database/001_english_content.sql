BEGIN;

ALTER TABLE categories ADD COLUMN IF NOT EXISTS english JSONB;
ALTER TABLE news ADD COLUMN IF NOT EXISTS english JSONB;
ALTER TABLE ads ADD COLUMN IF NOT EXISTS english JSONB;

-- Se rellenan solo traducciones ausentes para preservar las ediciones al repetir la migración.
UPDATE categories AS category
SET english = jsonb_build_object('name', translation.name, 'description', translation.description)
FROM (VALUES
  ('politica', 'Politics', 'Government news and current political affairs.'),
  ('economia', 'Economy', 'Markets, finance and jobs.'),
  ('deportes', 'Sports', 'Results and the latest sports news.'),
  ('tecnologia', 'Technology', 'Innovation, science and technology.'),
  ('cultura', 'Culture', 'Art, film, music and society.'),
  ('internacional', 'International', 'Top stories from around the world.')
) AS translation(slug, name, description)
WHERE category.slug = translation.slug AND category.english IS NULL;

-- El título original identifica las noticias iniciales sin depender del orden de sus identificadores.
UPDATE news AS article
SET english = jsonb_build_object(
  'title', translation.title,
  'content', translation.content,
  'locationName', translation.place,
  'keywords', translation.keywords
)
FROM (VALUES
  ('Jensen Huang responde ante el Congreso de EE. UU. por las ventas de chips de Nvidia a China',
   'Jensen Huang answers to U.S. Congress over Nvidia chip sales to China',
   $$Nvidia CEO Jensen Huang appeared before U.S. congressional committees in early December to explain chip sales to China. The company's chief legal officer appeared a day later. Several lawmakers pointed to contradictions between their accounts, and some raised national security concerns.

On December 6, the Department of Justice said the available evidence provided no grounds to hold Nvidia or Huang criminally liable. Another Senate hearing is scheduled for December 17. The allegations are political and do not constitute evidence of a crime.

Sources: Infobae and Heraldo USA (December 6, 2026).$$,
   'Washington, D.C., United States', ARRAY['nvidia', 'jensen huang', 'china', 'congress']),
  ('Gigantes tecnológicos piden migrar al cifrado poscuántico tras hallazgos de IA en criptografía',
   'Tech giants urge a shift to post-quantum encryption after AI cryptography findings',
   $$Amazon, Apple, Google, Microsoft, Anthropic, OpenAI and other companies issued a joint statement backing U.S. government guidance to adopt NIST post-quantum standards as soon as possible. Anthropic and OpenAI said researchers used unreleased models to find weaknesses in cryptography.

The reported weaknesses do not affect an encryption standard currently in use, and the UK's National Cyber Security Centre said there was no imminent threat to everyday encryption. The companies are still urging organizations to begin the transition.

Sources: Fortune and ITV News (December 3, 2026).$$,
   'Washington, D.C., United States', ARRAY['cybersecurity', 'encryption', 'anthropic', 'openai']),
  ('Altman y Brockman: OpenAI renunciaría a la superinteligencia si implica perder el control humano',
   'Altman and Brockman say OpenAI would forgo superintelligence if humans lost control',
   $$According to specialist outlets, Sam Altman and Greg Brockman published an essay on November 30 saying OpenAI would stop building superintelligence if it meant losing human control over the future. They called on other leading laboratories to make the same commitment.

On December 6, Altman also said on an a16z podcast that he was unsure whether recursive AI self-improvement was safe for people. These remain public statements and carry no binding obligations between companies.

Sources: The Rundown and Crypto Briefing (November 30 and December 6, 2026).$$,
   'San Francisco, United States', ARRAY['openai', 'sam altman', 'artificial intelligence', 'safety']),
  ('Woolworths confirma el robo de datos de clientes: una de las filtraciones más grandes de Australia',
   'Woolworths confirms customer data theft in one of Australia’s largest breaches',
   $$Supermarket chain Woolworths confirmed on December 4 that attackers accessed a database containing about 14 million customer and Everyday Rewards records. The exposed data included names, dates of birth, addresses, email addresses, phone numbers and rewards card numbers. Banking details, passwords and identity documents were excluded.

The company warned of possible scams. The figure of 14 million refers to records and may differ from the number of people affected. The same week saw an attack on DoorDash that used AI tools to access contact details, and a ransomware attack on a German healthcare network that may have affected up to 225,000 patients.

Sources: ABC News (Australia), Fox News and Cybersecurity News (December 2026).$$,
   'Sydney, Australia', ARRAY['hacking', 'cybersecurity', 'data', 'australia']),
  ('Anthropic debuta en el Nasdaq con la mayor salida a bolsa de la historia',
   'Anthropic debuts on Nasdaq in the largest IPO on record',
   $$Anthropic began trading on Nasdaq on November 19 under the ticker ANT. It priced its shares at $83 and raised about $81.3 billion, the largest initial public offering on record. Shares opened at $111.50, 34% above the offering price.

Al Jazeera reported that shares closed their first day at $97.17, about 17% above the offering price, as the Nasdaq fell 2.2%. Reports put the company's valuation near $1.5 trillion.

Sources: Fox Business, Al Jazeera and StockAnalysis (November 19, 2026).$$,
   'New York, United States', ARRAY['anthropic', 'stock market', 'nasdaq', 'investment']),
  ('El dólar abre diciembre en mínimos históricos en Costa Rica',
   'The dollar starts December at record lows in Costa Rica',
   $$The average Monex exchange rate fell to ₡442.88 per U.S. dollar on December 2 and closed at ₡442.47 on December 3, both new record lows. The year began at ₡497.07, and the Central Bank has intervened by purchasing foreign currency throughout 2026.

Some institutions expect the dollar to end the year between ₡440 and ₡465. Monex figures are market averages and differ from the Central Bank's official reference rate.

Sources: Observador and La Nación (December 2 and 3, 2026).$$,
   'San José, Costa Rica', ARRAY['dollar', 'exchange rate', 'costa rica', 'central bank']),
  ('Laura Fernández gobierna Costa Rica desde mayo con foco en seguridad y un nuevo ministerio del mar',
   'Laura Fernández leads Costa Rica with a focus on security and a new ministry for the seas',
   $$Laura Fernández won the first round of the February 1, 2026 election and took office on May 8 for the 2026–2030 term, becoming the second woman to hold the presidency in Costa Rican history.

As she swore in her cabinet, Fernández announced a Ministry of Coasts, Seas and Fisheries and pledged a tougher response to violence linked to drug trafficking. Euronews reported that she kept Rodrigo Chaves in a role it described as “superminister.”

Sources: Infobae and Euronews (May 8, 2026).$$,
   'San José, Costa Rica', ARRAY['costa rica', 'laura fernández', 'government', 'security']),
  ('España gana el Mundial 2026 al vencer 1-0 a Argentina en la final',
   'Spain wins the 2026 World Cup after beating Argentina 1–0 in the final',
   $$According to NTN24, Spain beat Argentina 1–0 in the FIFA World Cup final on July 19. For the first time, the tournament was held in three countries: the United States, Canada and Mexico.

Days later, Prensa Libre reported a controversy after U.S. President Donald Trump refused to leave the stage where Spain celebrated its title.

Sources: NTN24 and Prensa Libre (July 2026).$$,
   'New York and New Jersey, United States', ARRAY['2026 world cup', 'football', 'spain', 'argentina']),
  ('Herediano se corona campeón del Clausura 2026 ante Saprissa',
   'Herediano claims the 2026 Clausura title against Saprissa',
   $$Herediano lifted Costa Rica's 2026 Clausura trophy after beating Saprissa 3–2 on aggregate in the final under coach José Giacone.

Source: Emisoras Unidas, roundup of Central American league champions (May 25, 2026).$$,
   'Heredia, Costa Rica', ARRAY['herediano', 'saprissa', 'league', 'costa rica']),
  ('Bad Bunny vuelve a ser el artista más escuchado del mundo en Spotify',
   'Bad Bunny is the world’s most-streamed artist on Spotify again',
   $$Spotify Wrapped 2026 named Bad Bunny its top global artist of the year with more than 19.5 billion streams. He now holds the record for the most wins on the platform. His album DeBÍ TiRAR MáS FOToS also led the album chart with more than 5 billion streams.

KATSEYE became the platform's first Global Breakthrough Artist. Drake led the U.S. rankings, followed by Taylor Swift and Morgan Wallen.

Sources: Euronews and Axios (December 2, 2026).$$,
   'Stockholm, Sweden', ARRAY['spotify', 'bad bunny', 'music', 'wrapped']),
  ('La COP31 en Antalya termina con resultados divididos sobre el texto clave',
   'COP31 in Antalya closes with mixed assessments of the key text',
   $$The United Nations climate conference opened in Antalya, Türkiye, on November 9, with Australian Minister for Climate Change and Energy Chris Bowen leading negotiations. The Earth Negotiations Bulletin reported that the program's future was unclear after delegates failed to adopt a decision on the key text.

The UN Framework Convention on Climate Change highlighted decisions on several key issues, including a just transition. Assessments of the outcome vary by source.

Sources: ENB/IISD, UNFCCC and Actualidad Ambiental (November 2026).$$,
   'Antalya, Türkiye', ARRAY['cop31', 'climate change', 'climate', 'türkiye']),
  ('Ciberseguridad hoy: Mooney confirma un ataque y explotan fallas de OpenEMR en menos de 24 horas',
   'Cybersecurity roundup: Mooney confirms attack and OpenEMR flaws are exploited within 24 hours',
   $$Italian financial platform Mooney confirmed a cyberattack on December 5 and said it had not paid a ransom. A criminal group claims to have stolen 66 GB of data, a figure that has not been independently verified.

On the same day, Moncloa cited security firm VulnCheck as reporting that attackers took advantage of vulnerabilities in the OpenEMR healthcare software in less than 24 hours. The intrusion targeted medical records and did not involve widespread file encryption. Basic precautions include keeping software updated and reviewing access.

Sources: Moncloa and Pasquale Pillitteri (December 5, 2026).$$,
   'Milan, Italy', ARRAY['cyberattack', 'ransomware', 'mooney', 'openemr']),
  ('Bitcoin se desploma a cerca de 52.000 dólares, su nivel más bajo desde agosto de 2024',
   'Bitcoin falls to about $52,000, its lowest level since August 2024',
   $$Bitcoin fell to around $52,000 on December 3, its lowest level since August 2024, and the decline continued on December 4. Financial outlets linked the slide to a U.S. National Security Agency notice on encryption that spread on social media, and to fears that artificial intelligence and quantum computing could jeopardize the security of digital assets.

Liquidations of leveraged positions intensified the move. The cryptocurrency has lost about 40% so far in 2026. Exact prices vary by data provider. This article is not investment advice.

Sources: CryptoTicker, La República (Colombia) and DiarioBitcoin (December 3 and 4, 2026).$$,
   NULL, ARRAY['bitcoin', 'cryptocurrencies', 'markets', 'nsa']),
  ('Trump vuelve a presionar a la Fed para bajar las tasas antes de su decisión del 9 de diciembre',
   'Trump renews pressure on the Fed to cut rates before its December 9 decision',
   $$President Donald Trump wrote on Truth Social that U.S. interest rates were too high, called for a cut and blamed Kevin Warsh, according to Infobae. The Federal Reserve is due to announce its decision on December 9.

In a December 5 speech, Trump also defended his industrial plan to overtake China in chipmaking and artificial intelligence amid the political controversy surrounding Nvidia, according to EFE.

Sources: Infobae and EFE (December 5 and 6, 2026).$$,
   'Washington, D.C., United States', ARRAY['trump', 'federal reserve', 'interest rates', 'economy']),
  ('Israel afirma haber matado al jefe militar de Hamás en Gaza mientras sube la tensión con Irán',
   'Israel says it killed a Hamas military leader in Gaza as tensions with Iran rise',
   $$Israel said on December 6 that it killed Nafez Sabih, head of the Al Qassam Brigades, the armed wing of Hamas, in an airstrike in Gaza City. The strike killed five other people, including two children, according to the Israeli government and local sources. Prime Minister Benjamin Netanyahu said he would continue pursuing Hamas leaders.

Palestinian authorities say more than 1,700 people have been killed in Gaza since the October 2025 ceasefire. Separately, an AP report cited by Democracy Now said Netanyahu asked the United States for permission to strike Iran and the Trump administration refused. The figures come from parties to the conflict and vary by source.

Sources: El Nuevo Día, Gestión, teleSUR and Democracy Now (December 1 and 6, 2026).$$,
   'Gaza City', ARRAY['gaza', 'israel', 'hamas', 'iran']),
  ('Las Grandes Ligas siguen paralizadas por un conflicto laboral y Trump ofrece intervenir',
   'Major League Baseball remains on hold amid labor dispute as Trump offers to intervene',
   $$According to Dominican outlets, a labor dispute between owners and players continues to halt regular Major League Baseball activity. President Donald Trump said on December 5 that he was willing to intervene, although no formal contact with the parties has been reported.

Source: 7días (December 5, 2026).$$,
   NULL, ARRAY['baseball', 'major league baseball', 'mlb', 'trump']),
  ('Musk contra OpenAI: el jurado dio la razón a OpenAI, pero siguen otros litigios',
   'Musk v. OpenAI: Jury sides with OpenAI as other litigation continues',
   $$On May 18, 2026, a jury sided with OpenAI and its executives in Elon Musk's lawsuit, finding that the claims were filed too late. The judge adopted that finding, and Musk said he would appeal.

Another antitrust case brought by Musk's companies, including xAI, against OpenAI and Apple remains open. According to the cited sources, Apple reached a settlement and left the case in September. Trial dates vary by source.

Sources: Wikipedia (Musk v. Altman), Yahoo Finance and Quartz.$$,
   NULL, ARRAY['elon musk', 'openai', 'lawsuit', 'xai']),
  ('Laura Fernández denuncia que bandas criminales ordenaron asesinarla desde las cárceles',
   'Laura Fernández alleges criminal gangs ordered her assassination from prison',
   $$President Laura Fernández said on November 16, according to Infobae, that criminal gangs inside the country's prisons ordered her assassination. She said the allegation was based on intelligence reports and backed her tougher stance on organized crime.

Her government introduced 12 security bills in its first six months. Fernández said she would seek a suspension of constitutional guarantees only in specific areas and in the event of a severe homicide crisis.

Sources: Infobae (November 16, 2026) and La República.$$,
   'San José, Costa Rica', ARRAY['costa rica', 'laura fernández', 'organized crime', 'prisons'])
) AS translation(original_title, title, content, place, keywords)
WHERE article.title = translation.original_title AND article.english IS NULL;

COMMIT;
