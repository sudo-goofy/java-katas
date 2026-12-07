import java.util.Scanner;

public class Funkspruch {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String geheimtext = scanner.nextLine();
        String codewort = scanner.nextLine();

        System.out.println(entschluessleNachricht(geheimtext, codewort));
    }

    static char entschluessleBuchstabe(char geheim, char schluessel) {
        // Teil 1: Ersetze den Platzhalter durch deine Berechnung.
        return '?';
    }

    static String entschluessleNachricht(String geheimtext, String codewort) {
        String klartext = "";

        klartext = klartext
                + entschluessleBuchstabe(geheimtext.charAt(0), codewort.charAt(0));

        // Teil 2: Ergänze die Aufrufe für die Stellen 1 bis 5.
        return klartext;
    }
}
