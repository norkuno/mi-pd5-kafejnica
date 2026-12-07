# Atkārtoti izmantojamas uzvedņu veidnes

Pirms nosūtīšanas aizstāj laukus `<...>` ar sava uzdevuma informāciju.

## 1. Plāns pirms koda

```text
Izlasi <prasību fails> un attiecīgos projekta norādījumus.

Uzdevums: <ko vēlos panākt>
Robežas: <kas ir iekļauts un kas nav jāmaina>
Iespējamie faili: <faili>

Vispirms tikai izskaidro pašreizējo situāciju un uzraksti īsu plānu:
- kādas izmaiņas vajadzīgas un kuros failos;
- kādas pārbaudes vai lēmumi nepieciešami;
- ar kādām komandām varēšu pārbaudīt rezultātu.

Neraksti kodu un nemaini failus. Ja prasībās ir neskaidrības, uzdod jautājumus.
```

## 2. Jauna funkcionalitāte ar ierobežojumiem un testiem

```text
Ievies šo funkcionalitāti: <funkcionalitāte>

Prasību avots: <prasību fails vai apraksts>
Maināmie faili: <faili>
Nemaināmie faili vai mapes: <faili vai mapes>
Uzvedības noteikumi un robežgadījumi: <ierobežojumi>
Pārbaudes komanda: <testa komanda>

Pirms izmaiņām izpēti attiecīgo kodu un esošos testus. Maini tikai norādītos
failus; ja nepieciešams mainīt vēl kādu failu, vispirms pajautā. Pēc izmaiņām
palaid norādīto pārbaudes komandu un novērs kļūdas lietotnes kodā, nevis testos.

Beigās īsi uzskaiti mainītos failus, ko tie dara, testu rezultātu un kā es varu
manuāli pārbaudīt funkcionalitāti.
```

## 3. Precīza izmaiņa vienā failā

```text
Maini tikai šo failu: <faila nosaukums>

Precīzā izmaiņa: <ko pievienot, labot vai izņemt>
Kas jāsaglabā nemainīts: <uzvedība, nosaukumi, formāts vai citi nosacījumi>
Pārbaudes komanda: <testa komanda vai „nav nepieciešama”>

Vispirms apskati faila esošo saturu. Veic tikai prasīto izmaiņu; nemaini citus
failus, funkciju vai klašu nosaukumus un ar uzdevumu nesaistītu uzvedību.
Ja prasību nevar izpildīt norādītajā failā, pirms citu failu maiņas paskaidro
kāpēc un pajautā.

Beigās norādi, kuras faila sadaļas vai rindas mainīji, kā arī pārbaudes rezultātu.
```
