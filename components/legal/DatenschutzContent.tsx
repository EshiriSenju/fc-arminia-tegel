import Link from "next/link";
import { fallbackSiteSettings } from "@/lib/data/fallback";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-lg font-bold uppercase text-navy mt-10 mb-4">{title}</h2>
      <div className="space-y-4 text-muted leading-relaxed">{children}</div>
    </section>
  );
}

export function DatenschutzContent() {
  const settings = fallbackSiteSettings;

  return (
    <div className="space-y-4 text-muted leading-relaxed">
      <p>
        Die Betreiber dieser Website nehmen den Schutz Ihrer persönlichen Daten sehr ernst. Wir
        behandeln Ihre personenbezogenen Daten vertraulich und entsprechend der gesetzlichen
        Datenschutzvorschriften sowie dieser Datenschutzerklärung.
      </p>
      <p>
        Die Nutzung unserer Website ist in der Regel ohne Angabe personenbezogener Daten möglich.
        Soweit auf unseren Seiten personenbezogene Daten (beispielsweise Name, Anschrift oder
        E-Mail-Adressen) erhoben werden, erfolgt dies, soweit möglich, stets auf freiwilliger Basis.
        Diese Daten werden ohne Ihre ausdrückliche Zustimmung nicht an Dritte weitergegeben.
      </p>
      <p>
        Wir weisen darauf hin, dass die Datenübertragung im Internet (z.&nbsp;B. bei der
        Kommunikation per E-Mail) Sicherheitslücken aufweisen kann. Ein lückenloser Schutz der
        Daten vor dem Zugriff durch Dritte ist nicht möglich.
      </p>

      <Section title="Cookies">
        <p>
          Diese Website verwendet teilweise so genannte Cookies. Cookies richten auf Ihrem Rechner
          keinen Schaden an und enthalten keine Viren. Cookies dienen dazu, unser Angebot
          nutzerfreundlicher, effektiver und sicherer zu machen. Cookies sind kleine Textdateien,
          die auf Ihrem Rechner abgelegt werden und die Ihr Browser speichert.
        </p>
        <p>
          Die meisten der von uns verwendeten Cookies sind so genannte „Session-Cookies“. Sie werden
          nach Ende Ihrer Browsersitzung automatisch gelöscht. Andere Cookies bleiben auf Ihrem
          Endgerät gespeichert, bis Sie diese löschen. Diese Cookies ermöglichen es uns, Ihren
          Browser beim nächsten Besuch wiederzuerkennen.
        </p>
        <p>
          Sie können Ihren Browser so einstellen, dass Sie über das Setzen von Cookies informiert
          werden und Cookies nur im Einzelfall erlauben, die Annahme von Cookies für bestimmte Fälle
          oder generell ausschließen sowie das automatische Löschen der Cookies beim Schließen des
          Browsers aktivieren. Bei der Deaktivierung von Cookies kann die Funktionalität dieser
          Website eingeschränkt sein.
        </p>
      </Section>

      <Section title="Server-Log-Dateien">
        <p>
          Der Provider der Seiten erhebt und speichert automatisch Informationen in so genannten
          Server-Log-Dateien, die Ihr Browser automatisch an uns übermittelt. Dies sind:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Browsertyp und Browserversion</li>
          <li>verwendetes Betriebssystem</li>
          <li>Referrer URL</li>
          <li>Hostname des zugreifenden Rechners</li>
          <li>Uhrzeit der Serveranfrage</li>
          <li>IP-Adresse</li>
        </ul>
        <p>
          Diese Daten sind nicht bestimmten Personen zuordenbar. Eine Zusammenführung dieser Daten
          mit anderen Datenquellen wird nicht vorgenommen. Wir behalten uns vor, diese Daten
          nachträglich zu prüfen, wenn uns konkrete Anhaltspunkte für eine rechtswidrige Nutzung
          bekannt werden.
        </p>
      </Section>

      <Section title="Kontaktformular">
        <p>
          Wenn Sie uns über unser Kontaktformular Informationen zukommen lassen, werden Ihre Angaben
          aus dem Formular inklusive der von Ihnen dort angegebenen Kontaktdaten zwecks Bearbeitung
          der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert. Diese Daten geben
          wir nicht ohne Ihre Einwilligung weiter.
        </p>
      </Section>

      <Section title="Übertragung und Speicherung von Informationen">
        <p>
          Wenn Sie uns durch einzelne Bereiche dieser Website (z.&nbsp;B. Kontaktanfrage,
          Buchungen, Bestellungen, Zahlungen, Feedback, Bewertung usw.) Informationen zukommen
          lassen, werden Ihre Angaben aus dem jeweiligen Bereich inklusive der von Ihnen dort
          angegebenen Kontaktdaten zwecks Bearbeitung der Anfrage und für den Fall von
          Anschlussfragen bei uns gespeichert. Diese Daten geben wir nicht ohne Ihre Einwilligung
          weiter.
        </p>
      </Section>

      <Section title="Newsletterdaten">
        <p>
          Wenn Sie den ggfs. auf unserer Website angebotenen Newsletter beziehen möchten, benötigen
          wir von Ihnen eine E-Mail-Adresse sowie Informationen, welche uns die Überprüfung
          gestatten, dass Sie der Inhaber der angegebenen E-Mail-Adresse sind und mit dem Empfang
          des Newsletters einverstanden sind. Weitere Daten werden nicht erhoben. Diese Daten
          verwenden wir ausschließlich für den Versand der angeforderten Informationen und geben
          sie nicht an Dritte weiter.
        </p>
        <p>
          Die erteilte Einwilligung zur Speicherung der Daten, der E-Mail-Adresse sowie deren
          Nutzung zum Versand des Newsletters können Sie jederzeit widerrufen, etwa über den
          „Abmelden“-Link im Newsletter.
        </p>
      </Section>

      <Section title="Datenschutzerklärung für die Nutzung von Google Analytics">
        <p>
          Diese Website nutzt Funktionen des Webanalysedienstes Google Analytics. Anbieter ist die
          Google Inc., 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA. Google Analytics
          verwendet sog. „Cookies“. Das sind Textdateien, die auf Ihrem Computer gespeichert werden
          und die eine Analyse der Benutzung der Website durch Sie ermöglichen.
        </p>
        <p>
          Die durch den Cookie erzeugten Informationen über Ihre Benutzung dieser Website werden in
          der Regel an einen Server von Google in den USA übertragen und dort gespeichert. Im Falle
          der Aktivierung der IP-Anonymisierung auf dieser Website wird Ihre IP-Adresse von Google
          jedoch innerhalb von Mitgliedstaaten der Europäischen Union oder in anderen Vertragsstaaten
          des Abkommens über den Europäischen Wirtschaftsraum zuvor gekürzt. Nur in Ausnahmefällen
          wird die volle IP-Adresse an einen Server von Google in den USA übertragen und dort
          gekürzt.
        </p>
        <p>
          Im Auftrag des Betreibers dieser Website wird Google diese Informationen benutzen, um Ihre
          Nutzung der Website auszuwerten, um Reports über die Websiteaktivitäten
          zusammenzustellen und um weitere mit der Websitenutzung und der Internetnutzung
          verbundene Dienstleistungen gegenüber dem Websitebetreiber zu erbringen. Die im Rahmen von
          Google Analytics von Ihrem Browser übermittelte IP-Adresse wird nicht mit anderen Daten von
          Google zusammengeführt.
        </p>
        <p>
          Sie können die Speicherung der Cookies durch eine entsprechende Einstellung Ihrer
          Browser-Software verhindern; wir weisen Sie jedoch darauf hin, dass Sie in diesem Fall
          gegebenenfalls nicht sämtliche Funktionen dieser Website vollumfänglich nutzen können. Sie
          können darüber hinaus die Erfassung der durch das Cookie erzeugten und auf Ihre Nutzung
          der Website bezogenen Daten (inkl. Ihrer IP-Adresse) an Google sowie die Verarbeitung
          dieser Daten durch Google verhindern, indem Sie das unter dem folgenden Link verfügbare
          Browser-Plugin herunterladen und installieren:{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout?hl=de"
            target="_blank"
            rel="noopener noreferrer"
            className="text-club-blue hover:text-club-blue-dark underline break-all"
          >
            https://tools.google.com/dlpage/gaoptout?hl=de
          </a>
        </p>
      </Section>

      <Section title="Datenschutzerklärung für die Nutzung von Facebook-Plugins (Like-Button)">
        <p>
          Auf unserer Website sind Plugins des sozialen Netzwerks Facebook integriert, Anbieter
          Facebook Inc., 1 Hacker Way, Menlo Park, California 94025, USA. Die Facebook-Plugins
          erkennen Sie am Facebook-Logo oder dem „Gefällt mir“-Button. Eine Übersicht über die
          Facebook-Plugins finden Sie hier:{" "}
          <a
            href="https://developers.facebook.com/docs/plugins/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-club-blue hover:text-club-blue-dark underline break-all"
          >
            https://developers.facebook.com/docs/plugins/
          </a>
          .
        </p>
        <p>
          Wenn Sie unsere Seiten besuchen, wird über das Plugin eine direkte Verbindung zwischen
          Ihrem Browser und dem Facebook-Server hergestellt. Facebook erhält dadurch die
          Information, dass Sie mit Ihrer IP-Adresse unsere Seite besucht haben. Wenn Sie den
          Facebook „Gefällt mir“-Button anklicken, während Sie in Ihrem Facebook-Account eingeloggt
          sind, können Sie die Inhalte unserer Seiten auf Ihrem Facebook-Profil verlinken. Dadurch
          kann Facebook den Besuch unserer Seiten Ihrem Benutzerkonto zuordnen.
        </p>
        <p>
          Wir weisen darauf hin, dass wir als Anbieter der Seiten keine Kenntnis vom Inhalt der
          übermittelten Daten sowie deren Nutzung durch Facebook erhalten. Weitere Informationen
          finden Sie in der Datenschutzerklärung von Facebook unter{" "}
          <a
            href="https://de-de.facebook.com/policy.php"
            target="_blank"
            rel="noopener noreferrer"
            className="text-club-blue hover:text-club-blue-dark underline break-all"
          >
            https://de-de.facebook.com/policy.php
          </a>
          . Wenn Sie nicht wünschen, dass Facebook den Besuch unserer Seiten Ihrem
          Facebook-Benutzerkonto zuordnen kann, loggen Sie sich bitte aus Ihrem Facebook-Konto aus.
        </p>
      </Section>

      <Section title="Datenschutzerklärung für die Nutzung von Twitter">
        <p>
          Auf unserer Website können Funktionen des Dienstes Twitter eingebunden sein. Diese
          Funktionen werden angeboten durch die Twitter Inc., 1355 Market Street, Suite 900, San
          Francisco, CA 94103, USA. Durch das Benutzen von Twitter und der Funktion „Re-Tweet“
          werden die von Ihnen besuchten Websites mit Ihrem Twitter-Account verknüpft und anderen
          Nutzern bekannt gegeben. Dabei werden auch Daten an Twitter übertragen.
        </p>
        <p>
          Wir weisen darauf hin, dass wir als Anbieter der Seiten keine Kenntnis vom Inhalt der
          übermittelten Daten sowie deren Nutzung durch Twitter erhalten. Weitere Informationen
          finden Sie in der Datenschutzerklärung von Twitter unter{" "}
          <a
            href="https://twitter.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-club-blue hover:text-club-blue-dark underline"
          >
            https://twitter.com/privacy
          </a>
          . Ihre Datenschutzeinstellungen bei Twitter können Sie in den Kontoeinstellungen unter{" "}
          <a
            href="https://twitter.com/account/settings"
            target="_blank"
            rel="noopener noreferrer"
            className="text-club-blue hover:text-club-blue-dark underline break-all"
          >
            https://twitter.com/account/settings
          </a>{" "}
          ändern.
        </p>
      </Section>

      <Section title="Datenschutzerklärung für die Nutzung von YouTube">
        <p>
          Unsere Website nutzt Plugins der von Google betriebenen Seite YouTube. Betreiber der
          Seiten ist die YouTube, LLC, 901 Cherry Ave., San Bruno, CA 94066, USA. Wenn Sie eine
          unserer mit einem YouTube-Plugin ausgestatteten Seiten besuchen, wird eine Verbindung zu
          den Servern von YouTube hergestellt. Dabei wird dem YouTube-Server mitgeteilt, welche
          unserer Seiten Sie besucht haben.
        </p>
        <p>
          Wenn Sie in Ihrem YouTube-Account eingeloggt sind, ermöglichen Sie YouTube, Ihr
          Surfverhalten direkt Ihrem persönlichen Profil zuzuordnen. Dies können Sie verhindern,
          indem Sie sich aus Ihrem YouTube-Account ausloggen. Weitere Informationen zum Umgang mit
          Nutzerdaten finden Sie in der Datenschutzerklärung von YouTube unter{" "}
          <a
            href="https://www.google.de/intl/de/policies/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-club-blue hover:text-club-blue-dark underline break-all"
          >
            https://www.google.de/intl/de/policies/privacy
          </a>
          .
        </p>
      </Section>

      <Section title="Externe Links zu sozialen Netzwerken">
        <p>
          Unsere Website enthält Links zu externen Profilen (z.&nbsp;B. Instagram und Facebook). Beim Anklicken dieser Links verlassen Sie unsere Website. Für die Verarbeitung
          personenbezogener Daten auf den Seiten der jeweiligen Anbieter gelten deren
          Datenschutzbestimmungen.
        </p>
      </Section>

      <Section title="Auskunft, Löschung, Sperrung">
        <p>
          Sie haben jederzeit das Recht auf unentgeltliche Auskunft über Ihre gespeicherten
          personenbezogenen Daten, deren Herkunft und Empfänger und den Zweck der Datenverarbeitung
          sowie ein Recht auf Berichtigung, Sperrung oder Löschung dieser Daten. Hierzu sowie zu
          weiteren Fragen zum Thema personenbezogene Daten können Sie sich jederzeit unter der im{" "}
          <Link href="/impressum" className="text-club-blue hover:text-club-blue-dark underline">
            Impressum
          </Link>{" "}
          angegebenen Adresse an uns wenden.
        </p>
        <p>
          Verantwortlicher: {settings.clubName}, {settings.address}, {settings.postalCode}{" "}
          {settings.city},{" "}
          <a
            href={`mailto:${settings.email}`}
            className="text-club-blue hover:text-club-blue-dark underline break-all"
          >
            {settings.email}
          </a>
        </p>
      </Section>

      <Section title="Widerspruch Werbe-Mails">
        <p>
          Der Nutzung von im Rahmen der Impressumspflicht veröffentlichten Kontaktdaten zur
          Übersendung von nicht ausdrücklich angeforderter Werbung und Informationsmaterialien wird
          hiermit widersprochen. Die Betreiber der Website behalten sich ausdrücklich rechtliche
          Schritte im Falle der unverlangten Zusendung von Werbeinformationen, etwa durch
          Spam-E-Mails, vor.
        </p>
      </Section>

      <p className="pt-6 text-sm text-muted/80 border-t border-line">
        Quell-Verweis:{" "}
        <a
          href="https://www.e-recht24.de"
          target="_blank"
          rel="noopener noreferrer"
          className="text-club-blue hover:text-club-blue-dark underline"
        >
          eRecht24
        </a>
      </p>
    </div>
  );
}
