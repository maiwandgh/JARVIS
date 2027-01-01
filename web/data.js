// Data. LAND: a 360x180 one-bit land mask, from world-atlas (ISC, Natural Earth).
// CITIES: name|country|lat|lng|index into ZONES, from city-timezones (MIT).
const LAND="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg/wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//8/AOL//x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID8///D/////9//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPgP/D////////8HAAAA4B8AADgAAAAAgH8AAAAAAAAAAAAAAAAAAAAAAAAABOC//wP8//////8BAADAfwAAAAAAAAAAAP4EAAAAAAAAAAAAAAAAAAAAAAAY+I73//j///////8AAAAAfwYAAAAAAAAAAAAfAAAAAAAAAAAAAAAAAAAAAPAAACDwH4D///////8BAAAAHAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAAAAD7h4PP9D8D//////38AAAAAAAAAAAAA/gAAAID/DwAAAAAAAAAAAAAAAAAAAMD/g7v/DwAA/v////8AAAAAAAAAAADgAwAA4P//PwAA4N8AAAAAAAAAAAAAgAMMAAAwAAAA+P////8BAAAAAAAAAAA4AAAA/P//AwAAAAAAAAAAAAAAAAAAgP8Axve5ewAA8P///38AAAAAAAAAAAAeAADw/////4cPAAcAAAAAAAAAAAAAwO9/xzf85wAA4P///zcAAAAAAAAAAAAHAJ7u//////8fgH8AAAAAAwAAAAAAAM//B3P8/w8A/////////wcAAAAAAIAPgG////////8f//8HAAAAAAD8fwAAEAD4H/j4//8A4P///wMAAAAAAPgHAAAAgN//////////////DwAAAAD+///x/4//P+/Bg/8BQP7//wcAAAAAwP8/AAAAj9///////////////89//v//////////////////////////////DwAA+P4egCEAAAAAAAAAAAAAAAAA8P//////////////////////////////AwAA4A4AACAAAAAAAAAAAAAAAAAAIP7/////////////////////////////AQDg8QAAABgAAAAAAAAAAAAAAAAAj///////////////////////////////AB6ADwAAAAAAAAAAAAAAAAAAAAAAQAD8///////////vw/0HAP8HAMAfAADA//l//v////////////////////8/AAf+//////////9BAPAHAP8HAAAAAADwf/z///////////////////////9/AID//////////38AwYADAPwBAAAAAAD+P/7/////////////////////f/8PAMD//////////z8AwA8AAPgBAAAAAAD+H/7/////////////////////Of8BAKD///z//////z8AwD8AAMABAAAAAAD+Pzz///////////////////9/wG8AAAD8EwD//////x8AwH8MAAAAAAAAAAD+P/D///////////////////95cAAAAADAAwD4/////38AwP8eAAAAAAAAwAGMH/D//////////////////wEAPAAAAADABgDA/////38AgP8/AAAAAAAAwANAD/b/////////////////fwAAfgAAAAAwAAAA//////8PgP8/AAAAAAAAwAFwD/7/////////////////PwCAfwAAAAAGAAAA//////9/wP//AAAAAAAAgAOwAv7/////////////////DwCAPwAAAAAAAAAA/v//////8///BwAAAAAAOA9w+f//////////////////HwSADwAAAAAAAACA/P//////4///DwAAAAAAvA/+/////////////////////wcADwAAAAAAAAAA8f//////4///DwAAAAAAHD///////////////////////wcAAwAAAAAAAAAA8P//////////DwAAAAAAAJ///////////////////////wUAAQAAAAAAAAAA+P//////////DAAAAAAAwOP//////////////////////w0AAAAAAAAAAAAAYP////////8wPAAAAAAAAPz//////////////////////wwAAAAAAAAAAAAAAP7///////8HfgAAAAAAgP///////////////////////wQAAAAAAAAAAAAAgP////////8HUAAAAAAAAP7/////////////////////fwQAAAAAAAAAAAAAAP////////+3AAAAAAAAAPz///97/B/+////////////PwgAAAAAAAAAAAAAAP////////9/AAAAAAAAAPj//v/z/wf+////////////HwAAAAAAAAAAAAAAAP////////8MAAAAAAAAAPz/+P8B/Mf/////////////DwYAAAAAAAAAAAAAgP///////z8AAAAAAAAA+P/H8/8A8If/////////////Bz8AAAAAAAAAAAAAgP///////x8AAAAAAAAA+H+wx/8A4A/+//////////9/AA0AAAAAAAAAAAAAAP///////x8AAAAAAAAA+D8Ajv/x4R/8//////////8/AAAAAAAAAAAAAAAAgP///////wMAAAAAAAAA+A8wuM///z/+/////////88fAAMAAAAAAAAAAAAAAP///////wMAAAAAAAAA/A8wEMf//x/+/////////ycOAAMAAAAAAAAAAAAAAP7/////fwEAAAAAAAAA/A8ACM7//x/8/////////wMegAEAAAAAAAAAAAAAAP7//////wAAAAAAAAAA+AcgBob//z/8/////////zcc0AEAAAAAAAAAAAAAAPz//////wAAAAAAAAAAQPB/AAQy/////////////x8c8AEAAAAAAAAAAAAAAPj//////wAAAAAAAAAAwPx/ADgg/////////////wcc/wEAAAAAAAAAAAAAAPj/////PwAAAAAAAAAA4P8/AACA/////////////w+EGQAAAAAAAAAAAAAAAMD/////HwAAAAAAAAAA8P9/AACA/////////////x/gAQAAAAAAAAAAAAAAAID/////BwAAAAAAAAAA/P//BweA/////////////x/AAAAAAAAAAAAAAAAAAID9////BwAAAAAAAAAA/P//D3/M/////////////z9AAAAAAAAAAAAAAAAAAAD5////BwAAAAAAAAAA/P///////////////////x8AAAAAAAAAAAAAAAAAAAD6/x8GBgAAAAAAAAAA/P///////8///////////z8AAAAAAAAAAAAAAAAAAAD0/wcABgAAAAAAAAAA//////+//4///////////z8AAAAAAAAAAAAAAAAAAADu/wcADgAAAAAAAADA//////+f/x///////////x8AAAAAAAAAAAAAAAAAAADI/wcATAAAAAAAAADg//////8//z/k/////////w8AAAAAAAAAAAAAAAAAAACQ/wcACAAAAAAAAADg//////9//v+I/////////wcAAAAAAAAAAAAAAAAAAAAw/wMAAAAAAAAAAADw//////9//n8cgP///////zMAAAAAAAAAAAAAAAAAAABg/gMAAAAAAAAAAADw/////////P9/AP///////xEAAAAAAAAAAAAAAAAAAAAA/AMAPQAAAAAAAAD4////////+P//AP7/////HxAAAAAAAAAAAAAAAAAAAAAA/AccYAAAAAAAAAD4////////+f9/APz/B///BAAAAAAAAAAAAAAAAAAAAAAA/AcegAMAAAAAAAD4////////8f8/AOD/B/8/AAAAAAAAAAAAAAAAAQAAAAAA+A8eAHgAAAAAAAD4////////4f8/AOD/Af4/BwAAAAAAAAAAAAAAAAAAAAAA8N8PQH4CAAAAAADw////////4/8fAOD/APw/AjAAAAAAAAAAAAAAAAAAAAAAgP8PAAAAAAAAAAD4////////x/8HAOB/APx/ADAAAAAAAAAAAAAAAAAAAAAAAP4HAAAAAAAAAAD4////////h/8AAOA/APz/ADAAAAAAAAAAAAAAAAAAAAAAAID/AQAAAAAAAAD4////////j/8AAMAPAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD/AQAAAAAAAAD4////////nx8AAMAPAMD/AXAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAD4////////vwcAAMAPAMD/AdAAAAAAAAAAAAAAAAAAAAAAAADgARAAAAAAAAD4////////fwAAAIAPAMD8AQABAAAAAAAAAAAAAAAAAAAAAADAAEgAAAAAAADw////////f3AAAIAPAID4AUgDAAAAAAAAAAAAAAAAAAAAAADAAf9bAAAAAADg/////////38AAAAPAEBwAIAAAAAAAAAAAAAAAAAAAAAAAACAE/9/AAAAAADA/////////38AAAAXAEAgAEQCAAAAAAAAAAAAAAAAAAAAAAAA7///AAAAAACA/////////z8AAAAaAMAAAIADAAAAAAAAAAAAAAAAAAAAAAAAyP//AwAAAACA/////////z8AAAAwAIAAAEAHAAAAAAAAAAAAAAAAAAAAAAAAwP//AwAAAAAA/v///////x8AAAAwAAADAAMDAAAAAAAAAAAAAAAAAAAAAAAAwP//fwAAAAAA/Af+/////x8AAAAAAAgHgAcAAAAAAAAAAAAAAAAAAAAAAAAAwP///wAAAAAAAAD0/////w8AAAAAADAHwAcAAAAAAAAAAAAAAAAAAAAAAAAAwP///wEAAAAAAADg/////wcAAAAAAGAG4AEAAAAAAAAAAAAAAAAAAAAAAAAA4P///wEAAAAAAADg/////wMAAAAAAOAM+AMAAAAAAAAAAAAAAAAAAAAAAAAA4P///wMAAAAAAADg/////wAAAAAAAIAL/gMYAAAAAAAAAAAAAAAAAAAAAAAA8P///wMAAAAAAADg////fwAAAAAAAIAH/vMYAAAAAAAAAAAAAAAAAAAAAAAA+P///wcAAAAAAADg////PwAAAAAAAAAH/gsAAQAAAAAAAAAAAAAAAAAAAAAA+P///38AAAAAAADg////PwAAAAAAAAAf/DkAIwAAAAAAAAAAAAAAAAAAAAAA+P////8DAAAAAADA////DwAAAAAAAAA+/DkA8wEEAAAAAAAAAAAAAAAAAAAA+P////8fAAAAAACA////DwAAAAAAAAA8wChE/g8QAAAAAAAAAAAAAAAAAAAA/P////9/AAAAAACA////BwAAAAAAAAA4AGgA8D8IAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAAAwAEAAxD9HAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAADgCAAAwP+AAQAAAAAAAAAAAAAAAAAA8P//////AQAAAAAA/v//BwAAAAAAAACAHwAAwH8ABAAAAAAAAAAAAAAAAAAA4P//////AQAAAAAA/v//BwAAAAAAAAAAQHYGAMcAAAAAAAAAAAAAAAAAAAAA4P//////AAAAAAAA/v//DwAAAAAAAAAAAAgBAIADOAAAAAAAAAAAAAAAAAAAwP////9/AAAAAAAA/v//DwAAAAAAAAAAAAAAAAQEIAAAAAAAAAAAAAAAAAAAwP////9/AAAAAAAA/v//DwAAAAAAAAAAAAAAAQQAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAAAA/v//HyAAAAAAAAAAAADAHwQAAAAAAAAAAAAAAAAAAAAAgP////8fAAAAAAAA////HzAAAAAAAAAAAADADw4AAAAAAAAAAAAAAAAAAAAAAP////8fAAAAAAAA////HzgAAAAAAAAAAADuBx4AAAQAAAAAAAAAAAAAAAAAAP7///8fAAAAAAAA////DzwAAAAAAAAAAAD/Dx4AAAAAAAAAAAAAAAAAAAAAAPj///8fAAAAAACA////Bz8AAAAAAAAAAID/Px4AAAgAAAAAAAAAAAAAAAAAAPD///8fAAAAAACA////AR8AAAAAAAAAAMD//z8AAABgAAAAAAAAAAAAAAAAAOD///8PAAAAAAAA////AB8AAAAAAAAAAOD//z8AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAOD///8AAAAAAAAAAAAAAAAAAAAAAMD///8HAAAAAAAA/v9/AB8AAAAAAAAAAP////8BAAEAAAAAAAAAAAAAAAAAAMD///8HAAAAAAAA/P9/gA8AAAAAAAAAgP////8BAAYAAAAAAAAAAAAAAAAAAOD///8DAAAAAAAA/P//gA8AAAAAAAAA4P////8HAAAAAAAAAAAAAAAAAAAAAOD//38AAAAAAAAA/P//gA8AAAAAAAAA4P////8HAAAAAAAAAAAAAAAAAAAAAOD//x8AAAAAAAAA/P9/AAcAAAAAAAAA4P////8PAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA/P8fAAAAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA+P8fAAAAAAAAAAAA4P////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA+P8fAAAAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAPD//wcAAAAAAAAA8P8PAAAAAAAAAAAAwP////8/AAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8HAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8DAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wEAAAAAAAAAwP8BAAAAAAAAAAAAgP8///8fAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAAwP8AAAAAAAAAAAAAgP8B/P8PAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAAwD8AAAAAAAAAAAAAgP8A2P8HAAAAAAAAAAAAAAAAAAAAAPD/OwAAAAAAAAAAgAAAAAAAAAAAAAAAAAcA6P8HAAABAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP8DAAACAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAEAAAAAAAAAAAAAAAAAPz/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAABMAAAAAAAAAAAAAAAAAPz/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGwAAAA8AAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAZAAAAAAAAAAAAAAAAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAADAAAAAAAAAAAAAAAAAP4fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAIABAAAAAAAAAAAAAAAAAPgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAOABAAAAAAAAAAAAAAAAAP4HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAP4DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH+AAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAIAfAAAAGAAe/MHvDwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAPz/OQDg/////////z8AAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAABAwP///wH8//////////8HAAAAAAAAAAAAAAAAAAAAAPAfAAAAAAAAAAAAAADw+////4P/////////////BwAAAAAAAAAAAAAAAAAAAHA/AAAAAAAAAAB+/////////+H//////////////wAAAAAAAAAAAAAAAAAAAH4/AAAAAAAA/v////////////j//////////////38AAAAAAAAAAAAAAAAAAAB/AAAAAADA/////////////////////////////z8AAAAAAAAAQB4A4P//efx/AAAAAADw/////////////////////////////x8AAAAAAAD8//8fgP////8fAAAAAADw/////////////////////////////wMAAAAAAP7///////////8DAAAAAAD//////////////////////////////wAAAAAAAP///////////x8AAAAAgP//////////////////////////////fwAAAADA/////////////wMAAAAA8P///////////////////////////////wAAAAAP////////////PwAAAPwA/////////////////////////////////wcAAAAAAP//////////fwAAAP4BwP//////////////////////////////HwAAAAAAAP7//////////x/8wB8AwP//////////////////////////////DwAAAAAA/v////////////8fABz8////////////////////////////////PwAAAAAA+P//////////////8f///////////////////////////////////wEAAAAA/P///////////////////////////////////////////////////x8AIOD//x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const ZONES=["Asia/Tokyo", "Asia/Kolkata", "America/Mexico_City", "Asia/Shanghai", "America/Sao_Paulo", "America/New_York", "Asia/Karachi", "America/Argentina/Buenos_Aires", "Europe/Moscow", "Europe/Istanbul", "Asia/Dhaka", "Africa/Cairo", "Asia/Seoul", "Asia/Jakarta", "America/Los_Angeles", "Europe/London", "Asia/Tehran", "America/Lima", "Asia/Manila", "America/Bogota", "Africa/Kinshasa", "America/Chicago", "Asia/Bangkok", "Asia/Hong_Kong", "Australia/Sydney", "Asia/Chongqing", "Asia/Baghdad", "Europe/Paris", "Australia/Melbourne", "Asia/Taipei", "Africa/Lagos", "America/Toronto", "Asia/Ho_Chi_Minh", "Asia/Riyadh", "Asia/Singapore", "Asia/Rangoon", "Africa/Luanda", "Africa/Abidjan", "Asia/Harbin", "Africa/Khartoum", "Europe/Madrid", "Europe/Berlin", "Africa/Casablanca", "Asia/Kabul", "America/Bahia", "America/Montreal", "America/Fortaleza", "Africa/Addis_Ababa", "Asia/Pyongyang", "America/Santiago", "Africa/Nairobi", "Africa/Johannesburg", "Africa/Dar_es_Salaam", "Africa/Algiers", "America/Recife", "Africa/Dakar", "America/Detroit", "Asia/Damascus", "America/Phoenix", "America/Monterrey", "America/Caracas", "America/Guayaquil", "Europe/Kyiv", "Europe/Rome", "America/Havana", "Asia/Tashkent", "Europe/Vienna", "Africa/Accra", "Asia/Baku", "Europe/Athens", "America/Denver", "Asia/Aden", "America/La_Paz", "Europe/Bucharest", "Asia/Urumqi", "America/Belem", "Asia/Beirut", "Asia/Jerusalem", "Europe/Warsaw", "Europe/Minsk", "Europe/Budapest", "Europe/Lisbon", "America/Manaus", "Africa/Douala", "America/Port-au-Prince", "Asia/Kuala_Lumpur", "Africa/Tunis", "Africa/Harare", "Indian/Antananarivo", "Africa/Conakry", "Asia/Phnom_Penh", "America/Tijuana", "America/Vancouver", "America/Puerto_Rico", "Africa/Bamako", "Australia/Brisbane", "Africa/Kampala", "Europe/Brussels", "America/Argentina/Cordoba", "America/Ojinaga", "Africa/Maputo", "Africa/Lusaka", "Asia/Yekaterinburg", "Asia/Makassar", "Africa/Brazzaville", "Europe/Stockholm", "Asia/Dubai", "Asia/Novosibirsk", "Africa/Tripoli", "Australia/Perth", "Africa/Lubumbashi", "America/Indiana/Indianapolis", "Africa/Lome", "Europe/Belgrade", "Asia/Yerevan", "Asia/Almaty", "Asia/Qatar", "Asia/Omsk", "Europe/Copenhagen", "America/Santo_Domingo", "Asia/Kuwait", "Asia/Amman", "Asia/Tbilisi", "Europe/Sofia", "Europe/Dublin", "America/Edmonton", "America/Guatemala", "America/Maceio", "Europe/Samara", "Africa/Ouagadougou", "Australia/Adelaide", "Africa/Mogadishu", "Europe/Amsterdam", "America/Asuncion", "America/Managua", "Africa/Monrovia", "America/Tegucigalpa", "Asia/Kathmandu", "Asia/Dushanbe", "America/Panama", "America/Merida", "Europe/Helsinki", "Africa/Ndjamena", "Africa/Niamey", "America/Argentina/Mendoza", "Asia/Ulaanbaatar", "Asia/Bishkek", "Europe/Saratov", "Africa/Kigali", "Europe/Volgograd", "America/Jamaica", "Africa/Djibouti", "Pacific/Auckland", "America/Montevideo", "America/Chihuahua", "Africa/Bangui", "Africa/Porto-Novo", "Europe/Zurich", "Europe/Riga", "America/El_Salvador", "Europe/Zagreb", "Europe/Oslo", "Africa/Nouakchott", "America/Mazatlan", "America/Campo_Grande", "America/Argentina/Tucuman", "Europe/Sarajevo", "Asia/Vientiane", "Europe/Chisinau", "Asia/Muscat", "Europe/Tirane", "Asia/Ashgabat", "Asia/Samarkand", "Africa/Blantyre", "Asia/Krasnoyarsk", "America/Winnipeg", "America/Cuiaba", "Europe/Zaporozhye", "America/Kentucky/Louisville", "Africa/Asmara", "Asia/Vladivostok", "Europe/Prague", "Pacific/Honolulu", "Asia/Pontianak", "Asia/Irkutsk", "Europe/Ulyanovsk", "Asia/Barnaul", "Asia/Macau", "America/Hermosillo", "Asia/Kuching", "Africa/Libreville", "Asia/Novokuznetsk", "Europe/Vilnius", "Europe/Astrakhan", "America/Cancun", "America/Argentina/Salta", "Europe/Skopje", "Asia/Gaza", "Asia/Kashgar", "Asia/Tomsk", "America/Matamoros", "Europe/Kirov", "Africa/Freetown", "Europe/Kaliningrad", "Europe/Bratislava", "Africa/Bissau", "Indian/Mauritius", "Europe/Tallinn"];
const CITIES=`Tokyo|Japan|35.7|139.8|0
Mumbai|India|19.0|72.9|1
Mexico City|Mexico|19.4|-99.1|2
Shanghai|China|31.2|121.4|3
Sao Paulo|Brazil|-23.6|-46.6|4
New York|United States of America|40.7|-74.0|5
Karachi|Pakistan|24.9|67.0|6
Buenos Aires|Argentina|-34.6|-58.4|7
Delhi|India|28.7|77.2|1
Moscow|Russia|55.8|37.6|8
Istanbul|Turkey|41.1|29.0|9
Dhaka|Bangladesh|23.7|90.4|10
Cairo|Egypt|30.0|31.2|11
Seoul|South Korea|37.6|127.0|12
Kolkata|India|22.5|88.3|1
Beijing|China|39.9|116.4|3
Jakarta|Indonesia|-6.2|106.8|13
Los Angeles|United States of America|34.0|-118.2|14
London|United Kingdom|51.5|-0.1|15
Tehran|Iran|35.7|51.4|16
Lima|Peru|-12.0|-77.1|17
Manila|Philippines|14.6|121.0|18
Bogota|Colombia|4.6|-74.1|19
Osaka|Japan|34.8|135.5|0
Rio de Janeiro|Brazil|-22.9|-43.2|4
Kinshasa|Congo (Kinshasa)|-4.3|15.3|20
Lahore|Pakistan|31.6|74.4|6
Guangzhou|China|23.1|113.3|3
Bengaluru|India|13.0|77.6|1
Chicago|United States of America|41.8|-87.8|21
Bangkok|Thailand|13.7|100.5|22
Hong Kong|Hong Kong S.A.R.|22.3|114.2|23
Chennai|India|13.1|80.3|1
Wuhan|China|30.6|114.3|3
Tianjin|China|39.1|117.2|3
Sydney|Australia|-33.9|151.2|24
Chongqing|China|29.6|106.6|25
Baghdad|Iraq|33.3|44.4|26
Hyderabad|India|17.4|78.5|1
Paris|France|48.9|2.3|27
Melbourne|Australia|-37.8|145.0|28
Taipei|Taiwan|25.0|121.6|29
Lagos|Nigeria|6.4|3.4|30
Toronto|Canada|43.7|-79.4|31
Ahmedabad|India|23.0|72.6|1
Dongguan|China|23.0|113.7|3
Ho Chi Minh City|Vietnam|10.8|106.7|32
Riyadh|Saudi Arabia|24.6|46.8|33
Shenzhen|China|22.6|114.1|3
Singapore|Singapore|1.3|103.9|34
Chittagong|Bangladesh|22.3|91.8|10
Shenyeng|China|41.8|123.4|3
Houston|United States of America|29.8|-95.3|21
Chengdu|China|30.7|104.1|25
St. Petersburg|Russia|59.9|30.3|8
Alexandria|Egypt|31.2|29.9|11
Belo Horizonte|Brazil|-19.9|-43.9|4
Pune|India|18.5|73.9|1
Yokohama|Japan|35.3|139.6|0
Rangoon|Myanmar|16.8|96.2|35
Xian|China|34.3|108.9|25
Luanda|Angola|-8.8|13.2|36
Ankara|Turkey|39.9|32.9|9
Philadelphia|United States of America|40.0|-75.2|5
Abidjan|Ivory Coast|5.3|-4.0|37
Busan|South Korea|35.1|129.0|12
Harbin|China|45.7|126.6|38
Nanjing|China|32.1|118.8|3
Surat|India|21.2|72.8|1
Khartoum|Sudan|15.6|32.5|39
Hechi|China|23.1|109.6|25
Barcelona|Spain|41.4|2.2|40
Berlin|Germany|52.5|13.4|41
Casablanca|Morocco|33.6|-7.6|42
Kabul|Afghanistan|34.5|69.2|43
Kano|Nigeria|12.0|8.5|30
Brasilia|Brazil|-15.8|-47.9|4
Salvador|Brazil|-13.0|-38.5|44
Montréal|Canada|45.5|-73.6|45
Dallas|United States of America|32.8|-96.8|21
Kanpur|India|26.5|80.3|1
Miami|United States of America|25.8|-80.2|5
Fortaleza|Brazil|-3.8|-38.6|46
Jeddah|Saudi Arabia|21.5|39.2|33
Haora|India|22.6|88.3|1
Addis Ababa|Ethiopia|9.0|38.7|47
Guadalajara|Mexico|20.7|-103.3|2
Hanoi|Vietnam|21.0|105.9|32
Pyongyang|North Korea|39.0|125.8|48
Santiago|Chile|-33.5|-70.7|49
Nairobi|Kenya|-1.3|36.8|50
Changchun|China|43.9|125.3|38
Cape Town|South Africa|-33.9|18.4|51
New Taipei|Taiwan|25.0|121.5|29
Taiyuan|China|37.9|112.5|3
Jaipur|India|26.9|75.8|1
Dar es Salaam|Tanzania|-6.8|39.3|52
Madrid|Spain|40.4|-3.7|40
Quezon City|Philippines|14.7|121.0|18
Johannesburg|South Africa|-26.2|28.0|51
Durban|South Africa|-29.9|31.0|51
Nagoya|Japan|35.2|136.9|0
El Giza|Egypt|30.0|31.2|11
Algiers|Algeria|36.8|3.1|53
Medellin|Colombia|6.3|-75.6|19
Porto Alegre|Brazil|-30.1|-51.2|4
Surabaya|Indonesia|-7.2|112.8|13
Dalian|China|38.9|121.6|3
Lucknow|India|26.9|80.9|1
Recife|Brazil|-8.1|-34.9|54
Faisalabad|Pakistan|31.4|73.1|6
Incheon|South Korea|37.5|126.6|12
Dakar|Senegal|14.7|-17.5|55
Boston|United States of America|42.3|-71.1|5
Detroit|United States of America|42.3|-83.1|56
Damascus|Syria|33.5|36.3|57
Atlanta|United States of America|33.8|-84.4|5
Daegu|South Korea|35.9|128.6|12
Izmir|Turkey|38.4|27.2|9
Washington, D.C.|United States of America|38.9|-77.0|5
Hangzhou|China|30.2|120.2|3
Phoenix|United States of America|33.5|-112.1|58
Zhangzhou|China|24.5|117.7|3
Jinan|China|36.7|117.0|3
Monterrey|Mexico|25.7|-100.3|59
Guiyang|China|26.6|106.7|25
Caracas|Venezuela|10.5|-66.9|60
Nagpur|India|21.2|79.1|1
Changsha|China|28.2|113.0|3
Zhengzhou|China|34.8|113.7|3
Mashhad|Iran|36.3|59.6|16
Curitiba|Brazil|-25.4|-49.3|4
Omdurman|Sudan|15.6|32.5|39
Lanzhou|China|36.1|103.8|25
Qingdao|China|36.1|120.3|3
Guayaquil|Ecuador|-2.2|-79.9|61
Ibadan|Nigeria|7.4|3.9|30
Cali|Colombia|3.4|-76.5|19
Shijianzhuang|China|38.1|114.5|3
Sapporo|Japan|43.1|141.3|0
Kyiv|Ukraine|50.4|30.5|62
Xiangtan|China|27.9|112.9|3
Nanchong|China|30.8|106.1|25
Aleppo|Syria|36.2|37.2|57
Kaohsiung|Taiwan|22.6|120.3|29
Jilin|China|43.8|126.6|38
Milan|Italy|45.5|9.2|63
Nanchang|China|28.7|115.9|3
Fukuoka|Japan|33.6|130.4|0
San Francisco|United States of America|37.7|-122.5|14
Havana|Cuba|23.1|-82.4|64
Tashkent|Uzbekistan|41.3|69.3|65
Vienna|Austria|48.2|16.4|66
Bandung|Indonesia|-7.0|107.6|13
Accra|Ghana|5.6|-0.2|67
Baku|Azerbaijan|40.4|49.9|68
Athens|Greece|38.0|23.7|69
Kunming|China|25.1|102.7|25
Suzhou|China|33.6|117.0|3
Bekasi|Indonesia|-6.2|107.0|13
San Diego|United States of America|32.8|-117.2|14
Medan|Indonesia|3.6|98.7|13
Indore|India|22.7|75.9|1
Denver|United States of America|39.7|-105.0|70
Sanaa|Yemen|15.4|44.2|71
Campinas|Brazil|-22.9|-47.1|4
Fuzhou|China|26.1|119.3|3
Patna|India|25.6|85.1|1
Zibo|China|36.8|118.0|3
Saidu|Pakistan|34.8|72.3|6
Santa Cruz|Bolivia|-17.8|-63.2|72
Bucharest|Romania|44.4|26.1|73
Taichung|Taiwan|24.2|120.7|29
Urumqi|China|43.8|87.6|74
Seattle|United States of America|47.6|-122.3|14
Rawalpindi|Pakistan|33.6|73.0|6
Benoni|South Africa|-26.1|28.3|51
Puebla|Mexico|19.0|-98.2|2
Belem|Brazil|-1.5|-48.5|75
Frankfurt|Germany|50.1|8.7|41
Beirut|Lebanon|33.9|35.5|76
Stuttgart|Germany|48.8|9.2|41
Shuyang|China|34.1|118.8|3
Maracaibo|Venezuela|10.7|-71.7|60
Hamburg|Germany|53.6|10.0|41
Tel Aviv-Yafo|Israel|32.1|34.8|77
Tangshan|China|39.6|118.2|3
Hefei|China|31.9|117.3|3
Warsaw|Poland|52.3|21.0|78
Minsk|Belarus|53.9|27.6|79
Rome|Italy|41.9|12.5|63
Rabat|Morocco|34.0|-6.8|42
Wanxian|China|30.8|108.4|25
Budapest|Hungary|47.5|19.1|80
Lisbon|Portugal|38.7|-9.1|81
Bhopal|India|23.2|77.4|1
Xuzhou|China|34.3|117.2|3
Sendai|Japan|38.3|141.0|0
Manaus|Brazil|-3.1|-60.0|82
Birmingham|United Kingdom|52.5|-1.9|15
Kyoto|Japan|35.0|135.7|0
Taian|China|36.2|117.1|3
Douala|Cameroon|4.1|9.7|83
Naples|Italy|40.8|14.2|63
Port-au-Prince|Haiti|18.5|-72.3|84
Irvine|United States of America|33.7|-117.8|14
George Town|Malaysia|5.4|100.3|85
Wenzhou|China|28.0|120.7|3
Haikou|China|20.1|110.3|25
Ludhiana|India|30.9|75.9|1
Goiania|Brazil|-16.7|-49.3|4
Palembang|Indonesia|-3.0|104.8|13
Hiroshima|Japan|34.4|132.4|0
Vadodara|India|22.3|73.2|1
Kalyan|India|19.3|73.2|1
Isfahan|Iran|32.7|51.7|16
Tunis|Tunisia|36.8|10.2|86
Valencia|Venezuela|10.2|-68.0|60
Harare|Zimbabwe|-17.8|31.0|87
Luoyang|China|34.7|112.5|3
Quito|Ecuador|-0.2|-78.5|61
Xiamen|China|24.4|118.1|3
Antananarivo|Madagascar|-18.9|47.5|88
Luzhou|China|28.9|105.4|25
Pittsburgh|United States of America|40.4|-80.0|5
Kobe|Japan|34.7|135.2|0
Katowice|Poland|50.3|19.0|78
Barranquilla|Colombia|11.0|-74.8|19
Agra|India|27.2|78.0|1
Handan|China|36.6|114.5|3
Conakry|Guinea|9.5|-13.7|89
Minneapolis|United States of America|45.0|-93.3|21
Nanning|China|22.8|108.3|25
Multan|Pakistan|30.2|71.5|6
Kumasi|Ghana|6.7|-1.6|67
Shantou|China|23.4|116.7|3
Phnom Penh|Cambodia|11.6|104.9|90
Tijuana|Mexico|32.5|-117.1|91
Datong|China|40.1|113.3|3
Vancouver|Canada|49.3|-123.1|92
Daejeon|South Korea|36.3|127.4|12
Gujranwala|Pakistan|32.2|74.2|6
Kuala Lumpur|Malaysia|3.2|101.7|85
Khulna|Bangladesh|22.8|89.6|10
San Juan|Puerto Rico|18.4|-66.1|93
Liuzhou|China|24.3|109.3|25
Fushun|China|41.9|123.9|3
Baltimore|United States of America|39.3|-76.6|5
Wuxi|China|31.6|120.3|3
Gwangju|South Korea|35.2|126.9|12
Bursa|Turkey|40.2|29.1|9
Suining|China|30.5|105.5|25
Karaj|Iran|35.8|51.0|16
Anshan|China|41.1|122.9|3
Yantai|China|37.5|121.4|3
Xinyang|China|32.1|114.1|3
Ad Damman|Saudi Arabia|26.4|50.1|33
Luan|China|31.8|116.5|3
Bamako|Mali|12.7|-8.0|94
Faridabad|India|28.4|77.3|1
Brisbane|Australia|-27.5|153.0|95
Kampala|Uganda|0.3|32.6|96
Nasik|India|20.0|73.8|1
Brussels|Belgium|50.8|4.3|97
Cordoba|Argentina|-31.4|-64.2|98
Kawasaki|Japan|35.5|139.7|0
Jinxi|China|40.8|120.8|3
San Antonio|United States of America|29.5|-98.5|21
Makkah|Saudi Arabia|21.4|39.8|33
Ciudad Juarez|Mexico|31.7|-106.5|99
Semarang|Indonesia|-7.0|110.4|13
Kharkiv|Ukraine|50.0|36.3|62
Pretoria|South Africa|-25.7|28.2|51
Mannheim|Germany|49.5|8.5|41
Yaounde|Cameroon|3.9|11.5|83
Asansol|India|23.7|87.0|1
Coimbatore|India|11.0|77.0|1
Ningbo|China|29.9|121.6|3
Tampa|United States of America|27.9|-82.5|5
Tainan|Taiwan|23.0|120.2|29
Maputo|Mozambique|-26.0|32.6|100
Manchester|United Kingdom|53.5|-2.2|15
Meerut|India|29.0|77.7|1
Davao|Philippines|7.1|125.6|18
Tabriz|Iran|38.1|46.3|16
Leon|Mexico|21.1|-101.7|2
Lusaka|Zambia|-15.4|28.3|101
Vishakhapatnam|India|17.7|83.3|1
Haiphong|Vietnam|20.8|106.7|32
San Jose|United States of America|37.3|-121.8|14
Yekaterinburg|Russia|56.9|60.6|102
Ghaziabad|India|28.7|77.4|1
Munich|Germany|48.1|11.6|41
Ujungpandang|Indonesia|-5.1|119.4|103
Qiqihar|China|47.3|124.0|38
Peshawar|Pakistan|34.0|71.5|6
St. Louis|United States of America|38.6|-90.2|21
Brazzaville|Congo (Brazzaville)|-4.3|15.3|104
Stockholm|Sweden|59.4|18.1|105
Turin|Italy|45.1|7.7|63
Varanasi|India|25.3|83.0|1
Dubai|United Arab Emirates|25.2|55.3|106
Hohhot|China|40.8|111.7|25
Long Beach|United States of America|33.8|-118.2|14
Nizhny Novgorod|Russia|56.3|44.0|8
Adana|Turkey|37.0|35.3|9
Shiraz|Iran|29.6|52.6|16
Huainan|China|32.6|117.0|3
Baotou|China|40.7|109.8|25
Mosul|Iraq|36.3|43.1|26
Maoming|China|21.9|110.9|74
Ganzhou|China|25.9|115.0|3
Novosibirsk|Russia|55.0|83.0|107
Tripoli|Libya|32.9|13.2|108
Portland|United States of America|45.5|-122.7|14
Perth|Australia|-32.0|115.8|109
La Paz|Bolivia|-16.5|-68.1|72
Kaduna|Nigeria|10.5|7.4|30
Rajkot|India|22.3|70.8|1
Linyi|China|35.1|118.3|3
Cilacap|Indonesia|-7.7|109.0|13
Cleveland|United States of America|41.5|-81.7|5
Mandalay|Myanmar|22.0|96.1|35
Zaozhuang|China|34.9|117.6|3
Essen|Germany|51.4|7.0|41
Jabalpur|India|23.2|80.0|1
Amritsar|India|31.6|74.9|1
Las Vegas|United States of America|36.2|-115.2|14
Changzhou|China|31.8|120.0|3
Prayagraj|India|25.5|81.8|1
Xianyang|China|34.3|108.7|25
Lubumbashi|Congo (Kinshasa)|-11.7|27.5|110
Zhanjiang|China|21.2|110.4|74
Indianapolis|United States of America|39.7|-86.2|111
Fort Lauderdale|United States of America|26.1|-80.1|5
Madurai|India|9.9|78.1|1
Lome|Togo|6.1|1.2|112
Belgrade|Serbia|44.8|20.5|113
Nanyang|China|33.0|112.5|3
Yerevan|Armenia|40.2|44.5|114
Marseille|France|43.3|5.4|27
Bhilai|India|21.2|81.4|1
Almaty|Kazakhstan|43.3|76.9|115
Rosario|Argentina|-33.0|-60.7|98
Ft. Worth|United States of America|32.7|-97.3|21
Doha|Qatar|25.3|51.5|116
Omsk|Russia|55.0|73.4|117
Kobenhavn|Denmark|55.7|12.6|118
Mbuji-Mayi|Congo (Kinshasa)|-6.2|23.6|110
Masan|South Korea|35.2|128.6|12
Santo Domingo|Dominican Republic|18.5|-69.9|119
Suwon|South Korea|37.3|127.0|12
Chhatrapati Sambhajinagar|India|19.9|75.3|1
Kochi|India|10.0|76.2|1
Kuwait|Kuwait|29.4|48.0|120
Santos|Brazil|-24.0|-46.3|4
Amman|Jordan|32.0|35.9|121
Srinagar|India|34.1|74.8|1
Tbilisi|Georgia|41.7|44.8|122
Baoding|China|38.9|115.5|3
Sacramento|United States of America|38.6|-121.5|14
Warangal|India|18.0|79.6|1
Rostov|Russia|47.2|39.7|8
Abbottabad|Pakistan|34.1|73.2|6
Sofia|Bulgaria|42.7|23.3|123
Ankang|China|32.7|109.0|25
Zhuhai|China|22.3|113.6|3
Port Harcourt|Nigeria|4.8|7.0|30
Chelyabinsk|Russia|55.2|61.4|102
Toluca|Mexico|19.3|-99.7|2
Dublin|Ireland|53.3|-6.2|124
Kazan|Russia|55.7|49.1|8
Calgary|Canada|51.1|-114.1|125
Ulsan|South Korea|35.5|129.3|12
Medina|Saudi Arabia|24.5|39.6|33
Guatemala|Guatemala|14.6|-90.5|126
Sholapur|India|17.7|75.9|1
Vitoria|Brazil|-20.3|-40.4|4
Maracay|Venezuela|10.2|-67.6|60
Neijiang|China|29.6|105.1|25
Vijayawada|India|16.5|80.6|1
Columbus|United States of America|40.0|-83.0|5
Zhongli|Taiwan|25.0|121.2|29
Maceio|Brazil|-9.6|-35.7|127
Maanshan|China|31.7|118.5|3
Samara|Russia|53.2|50.2|128
Niteroi|Brazil|-22.9|-43.1|4
Changde|China|29.0|111.7|3
Ouagadougou|Burkina Faso|12.4|-1.5|129
Leeds|United Kingdom|53.8|-1.6|15
Adelaide|Australia|-34.9|138.6|130
Kitakyushu|Japan|33.9|130.8|0
Mogadishu|Somalia|2.1|45.4|131
Songnam|South Korea|37.4|127.1|12
Huambo|Angola|-12.7|15.8|36
Cologne|Germany|50.9|7.0|41
Milwaukee|United States of America|43.1|-87.9|21
Fez|Morocco|34.1|-5.0|42
Yichun|China|27.8|114.4|3
Natal|Brazil|-7.0|-60.3|82
Ottawa|Canada|45.4|-75.7|31
Weifang|China|36.7|119.1|3
San Bernardino|United States of America|34.1|-117.3|14
Cincinnati|United States of America|39.2|-84.5|5
Ufa|Russia|54.8|56.0|102
Shangqiu|China|34.5|115.7|3
Barquisimeto|Venezuela|10.0|-69.3|60
Xinyi|China|34.4|118.4|3
Jodhpur|India|26.3|73.0|1
Jamshedpur|India|22.8|86.2|1
Seville|Spain|37.4|-6.0|40
Kansas City|United States of America|39.1|-94.6|21
Mudangiang|China|44.6|129.6|38
The Hague|Netherlands|52.1|4.3|132
Oakland|United States of America|37.8|-122.2|14
Sharjah|United Arab Emirates|25.4|55.4|106
Dnipropetrovsk|Ukraine|48.5|35.0|62
Daqing|China|46.6|125.0|38
Lyon|France|45.8|4.8|27
Chandigarh|India|30.7|76.8|1
Ranchi|India|23.4|85.3|1
Charlotte|United States of America|35.2|-80.8|5
Da Nang|Vietnam|16.1|108.2|32
Gaziantep|Turkey|37.1|37.4|9
Asuncion|Paraguay|-25.3|-57.6|133
Jianmen|China|30.7|113.2|3
Florence|Italy|43.8|11.3|63
Qom|Iran|34.7|51.0|16
Gwalior|India|26.2|78.2|1
Nezahualcoyotl|Mexico|19.4|-99.0|2
Benin City|Nigeria|6.3|5.6|30
Baoshan|China|25.1|99.2|25
Benxi|China|41.3|123.8|3
Sheffield|United Kingdom|53.4|-1.5|15
Shangrao|China|28.5|118.0|3
Managua|Nicaragua|12.2|-86.3|134
Austin|United States of America|30.3|-97.7|21
Ahvaz|Iran|31.3|48.7|16
Kelang|Malaysia|3.0|101.6|85
Jerusalem|Israel|31.8|35.2|77
Monrovia|Liberia|6.3|-10.8|135
Huaiyin|China|33.6|119.0|3
Huaibei|China|34.0|116.8|3
Xining|China|36.6|101.8|25
Dusseldorf|Germany|51.2|6.8|41
Jacksonville|United States of America|30.3|-81.7|5
Goyang|South Korea|37.7|126.8|12
Ikare|Nigeria|7.5|5.8|30
Tegucigalpa|Honduras|14.1|-87.2|136
Xiantao|China|30.4|113.4|3
Zigong|China|29.4|104.8|25
Kathmandu|Nepal|27.7|85.3|137
Zhuzhou|China|27.8|113.2|3
Hims|Syria|34.7|36.7|57
Hengyang|China|26.9|112.6|3
Hamamatsu|Japan|34.7|137.7|0
Cartagena|Colombia|10.4|-75.5|19
Amsterdam|Netherlands|52.3|4.9|132
Lupanshui|China|26.6|104.8|25
Edmonton|Canada|53.6|-113.5|125
Glasgow|United Kingdom|55.9|-4.3|15
Dushanbe|Tajikistan|38.6|68.8|138
Duisburg|Germany|51.4|6.8|41
Zhucheng|China|36.0|119.4|3
Tanjungkarang-Telubketung|Indonesia|-5.4|105.3|13
Qinhuangdao|China|39.9|119.6|3
Banghazi|Libya|32.1|20.1|108
Mysuru|India|12.3|76.7|1
Virginia Beach|United States of America|36.9|-76.0|5
Aba|Nigeria|5.1|7.3|30
Donetsk|Ukraine|48.0|37.8|62
Kaifeng|China|34.9|114.4|3
Basra|Iraq|30.5|47.8|26
Thiruvananthapuram|India|8.5|77.0|1
Abuja|Nigeria|9.1|7.5|30
Xuanzhou|China|31.0|118.8|3
Puch'on|South Korea|37.5|126.8|12
Tiruchirappalli|India|10.8|78.7|1
Cagayan de Oro|Philippines|8.5|124.7|18
Bogor|Indonesia|-6.6|106.8|13
Marrakesh|Morocco|31.6|-8.0|42
Yangquan|China|37.9|113.6|3
Pingdingshan|China|33.7|113.3|3
Padang|Indonesia|-1.0|100.4|13
Odessa|Ukraine|46.5|30.7|62
Panama City|Panama|9.0|-79.5|139
Nova Iguacu|Brazil|-22.7|-43.5|4
Az Zarqa|Jordan|32.1|36.1|121
Duque de Caxias|Brazil|-22.8|-43.3|4
Hubballi|India|15.4|75.1|1
Merida|Mexico|21.0|-89.6|140
Mombasa|Kenya|-4.0|39.7|50
Yancheng|China|33.4|120.1|3
Johor Bahru|Malaysia|1.5|103.7|85
Helsinki|Finland|60.2|24.9|141
Ndjamena|Chad|12.1|15.0|142
San Luis Potosi|Mexico|22.2|-101.0|2
Anyang|China|36.1|114.4|3
Torreon|Mexico|25.6|-103.4|59
Port Elizabeth|South Africa|-34.0|25.6|51
Mianyang|China|31.5|104.8|25
Niamey|Niger|13.5|2.1|143
Kermanshah|Iran|34.4|47.1|16
Mendoza|Argentina|-32.9|-68.8|144
Ulaanbaatar|Mongolia|47.9|106.9|145
Yueyang|China|29.4|113.1|3
Salem|India|11.7|78.2|1
Quanzhou|China|24.9|118.6|3
Xinxiang|China|35.3|113.9|3
Bishkek|Kyrgyzstan|42.9|74.6|146
Jullundur|India|31.3|75.6|1
Guilin|China|25.3|110.3|25
Jining|China|35.4|116.6|3
Newcastle|Australia|-32.8|151.8|24
Saratov|Russia|51.6|46.0|147
Chifeng|China|42.3|118.9|3
Cebu|Philippines|10.3|123.9|18
Nantong|China|32.0|120.8|3
Lingyuan|China|41.2|119.4|3
Cochabamba|Bolivia|-17.4|-66.2|72
Joao Pessoa|Brazil|-7.1|-34.9|46
Bhubaneshwar|India|20.3|85.8|1
Zhangjiakou|China|40.8|114.9|3
Kigali|Rwanda|-2.0|30.1|148
Volgograd|Russia|48.7|44.5|149
Rotterdam|Netherlands|51.9|4.5|132
Kingston|Jamaica|18.0|-76.8|150
Baoji|China|34.4|107.1|25
Heze|China|35.2|115.5|3
Irbil|Iraq|36.2|44.0|26
Bandar Lampung|Indonesia|-5.4|105.3|13
Kota|India|25.2|75.8|1
Porto|Portugal|41.2|-8.6|81
Nampo|North Korea|38.8|125.5|48
Bucaramanga|Colombia|7.1|-73.1|19
Raleigh|United States of America|35.8|-78.6|5
Queretaro|Mexico|20.6|-100.4|2
Callao|Peru|-12.1|-77.1|17
Foshan|China|23.0|113.1|3
Jiamusi|China|46.8|130.4|38
Bareilly|India|28.3|79.4|1
Jinzhou|China|41.1|121.1|3
Aligarh|India|27.9|78.1|1
Orlando|United States of America|28.5|-81.4|5
Atal Nagar|India|21.2|81.6|1
Yiyang|China|28.6|112.3|3
Malang|Indonesia|-8.0|112.6|13
Arequipa|Peru|-16.4|-71.5|17
Aden|Yemen|12.8|45.0|71
Vereeniging|South Africa|-26.6|28.0|51
Fuyang|China|30.1|120.0|3
Palermo|Italy|38.1|13.4|63
Xiangfan|China|32.0|112.1|3
Aguascalientes|Mexico|21.9|-102.3|2
Djibouti|Djibouti|11.6|43.1|151
Mesa|United States of America|33.4|-111.7|58
Lvov|Ukraine|49.8|24.0|62
Auckland|New Zealand|-36.9|174.8|152
Montevideo|Uruguay|-34.9|-56.2|153
Lodz|Poland|51.8|19.5|78
Krakow|Poland|50.1|20.0|78
Rajshahi|Bangladesh|24.4|88.6|10
Zaria|Nigeria|11.1|7.7|30
Moradabad|India|28.8|78.8|1
Memphis|United States of America|35.1|-90.0|21
Okayama|Japan|34.7|133.9|0
Agadir|Morocco|30.4|-9.6|42
Yangjiang|China|21.9|112.0|25
Bhiwandi|India|19.4|73.1|1
Dandong|China|40.1|124.4|3
Quetta|Pakistan|30.2|67.0|6
Chihuahua|Mexico|28.6|-106.1|154
Teresina|Brazil|-5.1|-42.8|46
General Santos|Philippines|6.1|125.2|18
Zhenjiang|China|32.2|119.4|3
Vila Velha|Brazil|3.2|-51.2|75
Liaoyang|China|41.3|123.2|3
Jos|Nigeria|9.9|8.9|30
Mexicali|Mexico|32.6|-115.5|91
Bengbu|China|32.9|117.3|3
Dhanbad|India|23.8|86.4|1
Bacolod|Philippines|10.6|123.0|18
Fuxin|China|42.0|121.7|3
Bangui|Central African Republic|4.4|18.6|155
Jiaxing|China|30.8|120.7|3
Cotonou|Benin|6.4|2.5|156
Albuquerque|United States of America|35.1|-106.6|70
Zurich|Switzerland|47.4|8.6|157
Riga|Latvia|57.0|24.1|158
Oran|Algeria|35.7|-0.6|53
Cucuta|Colombia|7.9|-72.5|19
Cheongju|South Korea|36.6|127.5|12
Tangier|Morocco|35.7|-5.8|42
Konya|Turkey|37.9|32.5|9
San Salvador|El Salvador|13.7|-89.2|159
Geneva|Switzerland|46.2|6.1|157
Lianyungang|China|34.6|119.2|3
Zagreb|Croatia|45.8|16.0|160
Joinville|Brazil|-26.3|-48.8|4
New Haven|United States of America|41.3|-72.9|5
Oslo|Norway|59.9|10.7|161
Qingyuan|China|23.7|113.0|3
Changzhi|China|36.2|113.1|3
Pekanbaru|Indonesia|0.6|101.4|13
Maiduguri|Nigeria|11.8|13.2|30
Nashville|United States of America|36.2|-86.8|21
Antalya|Turkey|36.9|30.7|9
Nouakchott|Mauritania|18.1|-16.0|162
Ilorin|Nigeria|8.5|4.5|30
Yongzhou|China|26.2|111.6|3
Kumamoto|Japan|32.8|130.7|0
Bulawayo|Zimbabwe|-20.2|28.6|87
Kozhikode|India|11.3|75.8|1
Culiacan|Mexico|24.8|-107.4|163
Sao Jose dos Campos|Brazil|-23.2|-45.9|4
Ansan|South Korea|37.3|126.9|12
Huzhou|China|30.9|120.1|3
Langfang|China|39.5|116.7|3
Yingkow|China|40.7|122.3|3
Islamabad|Pakistan|33.7|73.2|6
Can Tho|Vietnam|10.0|105.8|32
Antwerpen|Belgium|51.2|4.4|97
Enugu|Nigeria|6.5|7.5|30
Huangshi|China|30.2|115.1|3
Campo Grande|Brazil|-20.5|-54.6|164
Jiaozuo|China|35.3|113.2|3
Shizuoka|Japan|35.0|138.4|0
Jixi|China|45.3|131.0|38
Acapulco|Mexico|16.8|-99.9|2
Taizz|Yemen|13.6|44.0|71
Warri|Nigeria|5.5|5.8|30
Jaboatao|Brazil|-8.1|-35.0|54
Jeonju|South Korea|35.8|127.1|12
Saltillo|Mexico|25.4|-101.0|59
San Miguel de Tucuman|Argentina|-26.8|-65.2|165
Yichang|China|30.7|111.3|3
West Palm Beach|United States of America|26.7|-80.1|5
Shaoguan|China|24.8|113.6|3
Gorakhpur|India|26.8|83.4|1
Tucson|United States of America|32.2|-110.9|58
Tulsa|United States of America|36.1|-95.9|21
Amravati|India|20.9|77.8|1
Pingxiang|China|27.6|113.9|3
Puyang|China|35.7|115.0|3
Providence|United States of America|41.8|-71.4|5
Sarajevo|Bosnia and Herzegovina|43.9|18.4|166
Santo Andre|Brazil|-23.7|-46.5|4
Vientiane|Laos|18.0|102.6|167
Chisinau|Moldova|47.0|28.9|168
Muscat|Oman|23.6|58.6|169
Oklahoma City|United States of America|35.5|-97.5|21
Olinda|Brazil|-8.0|-34.8|54
Wuhu|China|31.4|118.4|3
El Paso|United States of America|31.8|-106.5|70
Tirana|Albania|41.3|19.8|170
Hegang|China|47.4|130.4|38
Zunyi|China|27.7|106.9|25
Yinchuan|China|38.5|106.3|25
Ipoh|Malaysia|4.6|101.1|85
Kolhapur|India|16.7|74.2|1
Leshan|China|29.6|103.7|25
As Sulaymaniyah|Iraq|35.6|45.4|26
Shiyan|China|32.6|110.8|3
Ashgabat|Turkmenistan|37.9|58.4|171
Bien Hoa|Vietnam|11.0|106.8|32
Zhanyi|China|25.6|103.8|25
Samarqand|Uzbekistan|39.7|66.9|172
Tianshui|China|34.6|105.9|25
Tolyatti|Russia|53.5|49.5|128
Sokoto|Nigeria|13.1|5.2|30
Buffalo|United States of America|42.9|-78.9|5
Lilongwe|Malawi|-14.0|33.8|173
Dehra Dun|India|30.3|78.1|1
Malacca|Malaysia|2.2|102.2|85
Norfolk|United States of America|36.8|-76.3|5
Hue|Vietnam|16.5|107.6|32
Omaha|United States of America|41.2|-96.0|21
Diyarbakir|Turkey|37.9|40.2|9
Toulouse|France|43.6|1.4|27
Liverpool|United Kingdom|53.4|-2.9|15
Haifa|Israel|32.8|35.0|77
Yulin|China|22.6|110.2|25
Yogyakarta|Indonesia|-7.8|110.4|13
Lille|France|50.6|3.1|27
Bremen|Germany|53.1|8.8|41
Ciudad Guayana|Venezuela|8.4|-62.6|60
Nice|France|43.7|7.3|27
Jammu|India|32.7|74.8|1
Al Hudaydah|Yemen|14.8|43.0|71
Genoa|Italy|44.4|8.9|63
Wroclaw|Poland|51.1|17.0|78
Meknes|Morocco|33.9|-5.6|42
Pietermaritzburg|South Africa|-29.6|30.4|51
Hamilton|Canada|43.2|-79.8|31
Dahuk|Iraq|36.9|43.0|26
Jhansi|India|25.5|78.6|1
Hannover|Germany|52.4|9.7|41
Morelia|Mexico|19.7|-101.2|2
Nurnberg|Germany|49.4|11.1|41
Jinhua|China|29.1|119.6|3
Zamboanga|Philippines|6.9|122.1|18
Bilbao|Spain|43.2|-2.9|40
Kananga|Congo (Kinshasa)|-5.9|22.4|110
Kandahar|Afghanistan|31.6|65.7|43
Krasnoyarsk|Russia|56.0|92.9|174
An Najaf|Iraq|32.0|44.3|26
Taizhou|China|32.5|119.9|3
Xiangtai|China|37.0|114.5|3
Naha|Japan|26.2|127.7|0
Izhevsk|Russia|56.9|53.2|128
Belagavi|India|15.9|74.5|1
Cardiff|United Kingdom|51.5|-3.2|15
Winnipeg|Canada|49.9|-97.2|175
Cuiaba|Brazil|-15.6|-56.1|176
Copenhagen|Denmark|55.7|12.6|118
Pointe-Noire|Congo (Brazzaville)|-4.8|11.9|104
Sangli|India|16.9|74.6|1
Krasnodar|Russia|45.0|39.0|8
Zaporizhzhya|Ukraine|47.9|35.2|177
Anshun|China|26.3|105.9|25
Namangan|Uzbekistan|41.0|71.7|65
Shaoxing|China|30.0|120.6|3
Gdansk|Poland|54.4|18.6|78
Poznan|Poland|52.4|16.9|78
Mangaluru|India|12.9|74.8|1
Louisville|United States of America|38.2|-85.7|178
Hamhung|North Korea|39.9|127.5|48
Ogbomosho|Nigeria|8.1|4.2|30
Al Hillah|Saudi Arabia|23.5|46.8|33
At Taif|Saudi Arabia|21.3|40.4|33
Asmara|Eritrea|15.3|38.9|179
Cuernavaca|Mexico|18.9|-99.2|2
Thessaloniki|Greece|40.7|22.9|69
Dortmund|Germany|51.5|7.5|41
Bandjarmasin|Indonesia|-3.3|114.6|103
Aracaju|Brazil|-10.9|-37.1|127
Nanded|India|19.2|77.3|1
Chiclayo|Peru|-6.8|-79.8|17
Vladivostok|Russia|43.1|131.9|180
Bannu|Pakistan|33.0|70.6|6
Blantyre|Malawi|-15.8|35.0|173
San Pedro Sula|Honduras|15.5|-88.0|136
Hsinchu|Taiwan|24.8|121.0|29
Prague|Czech Republic|50.1|14.5|181
Abu Dhabi|United Arab Emirates|24.5|54.4|106
Cuttack|India|20.5|85.9|1
Hachioji|Japan|35.7|139.3|0
Honolulu|United States of America|21.3|-157.9|182
Pontianak|Indonesia|-0.0|109.3|183
Bridgeport|United States of America|41.2|-73.2|5
Tampico|Mexico|22.3|-97.9|59
Icel|Turkey|36.8|34.6|9
Quebec|Canada|46.8|-71.2|45
Zahedan|Iran|29.5|60.8|16
Samsun|Turkey|41.3|36.3|9
Veracruz|Mexico|19.2|-96.2|2
Shihezi|China|44.3|86.0|74
Tongliao|China|43.6|122.3|3
Irkutsk|Russia|52.3|104.2|184
Yibin|China|28.8|104.6|25
Salt Lake City|United States of America|40.8|-111.9|70
Kryvyy Rih|Ukraine|47.9|33.3|62
Ulyanovsk|Russia|54.3|48.4|185
Yaroslavl|Russia|57.6|39.9|8
Voronezh|Russia|51.7|39.3|8
Barnaul|Russia|53.4|83.7|186
Denpasar|Indonesia|-8.7|115.2|103
Florianopolis|Brazil|-27.6|-48.5|4
Macau|Macau S.A.R|22.2|113.5|187
Beihai|China|21.5|109.1|25
Tarsus|Turkey|36.9|34.9|9
Nottingham|United Kingdom|53.0|-1.2|15
Malegaon|India|20.6|74.5|1
Wuppertal|Germany|51.3|7.2|41
Khabarovsk|Russia|48.5|135.1|180
Naypyidaw|Myanmar|19.8|96.1|35
Kayseri|Turkey|38.7|35.5|9
Bur Said|Egypt|31.3|32.3|11
Sorocaba|Brazil|-23.5|-47.5|4
Kisangani|Congo (Kinshasa)|0.5|25.2|110
Utsunomiya|Japan|36.5|139.9|0
Novo Hamburgo|Brazil|-29.7|-51.1|4
Kerman|Iran|30.3|57.1|16
Rizhao|China|35.4|119.5|3
Surakarta|Indonesia|-7.6|110.8|13
Kirkuk|Iraq|35.5|44.4|26
Mar del Plata|Argentina|-38.0|-57.6|7
Raurkela|India|22.2|84.8|1
Hermosillo|Mexico|29.1|-111.0|188
Ajmer|India|26.4|74.6|1
Bahawalpur|Pakistan|29.4|71.7|6
Dresden|Germany|51.0|13.8|41
Richmond|United States of America|37.6|-77.4|5
Concepcion|Chile|-36.8|-73.1|49
Zaragoza|Spain|41.7|-0.9|40
Hungnam|North Korea|39.8|127.6|48
Luxor|Egypt|25.7|32.7|11
Tiruppur|India|11.1|77.3|1
Salerno|Italy|40.7|14.8|63
Jiujiang|China|29.7|116.0|3
Grand Prairie|United States of America|32.7|-97.0|21
Rasht|Iran|37.3|49.6|16
Qui Nhon|Vietnam|13.8|109.2|32
Sargodha|Pakistan|32.1|72.7|6
Nellore|India|14.4|80.0|1
Fresno|United States of America|36.7|-119.8|14
El Mansura|Egypt|31.1|31.4|11
Yangzhou|China|32.4|119.4|3
Xingyi|China|25.1|104.9|25
Malaga|Spain|36.7|-4.4|40
Yuci|China|37.7|112.7|3
Kuching|Malaysia|1.5|110.3|189
Niigata|Japan|37.9|139.0|0
Kagoshima|Japan|31.6|130.6|0
Linfen|China|36.1|111.5|3
Jiangmen|China|22.6|113.1|3
Orenburg|Russia|51.8|55.1|102
Libreville|Gabon|0.4|9.5|190
Guntur|India|16.3|80.5|1
Novokuznetsk|Russia|53.8|87.1|191
Siping|China|43.2|124.3|38
Cangzhou|China|38.3|116.9|3
Constantine|Algeria|36.4|6.6|53
New Orleans|United States of America|30.0|-90.0|21
Makhachkala|Russia|43.0|47.5|8
Matsuyama|Japan|33.8|132.8|0
Vilnius|Lithuania|54.7|25.3|192
Sao Luis|Brazil|-2.5|-44.3|46
Leipzig|Germany|51.3|12.4|41
Trujillo|Peru|-8.1|-79.0|17
Goteborg|Sweden|57.8|12.0|105
Ribeirao Preto|Brazil|-21.2|-47.8|4
Soledad|Colombia|10.9|-74.8|19
Jincheng|China|35.5|112.8|3
Al Hufuf|Saudi Arabia|25.3|49.6|33
Hartford|United States of America|41.8|-72.7|5
Bordeaux|France|44.9|-0.6|27
Siliguri|India|26.7|88.5|1
Vinh|Vietnam|18.7|105.7|32
Bouake|Ivory Coast|7.7|-5.0|37
St. Paul|United States of America|44.9|-93.1|21
Bhavnagar|India|21.8|72.1|1
Shashi|China|30.3|112.2|3
Beira|Mozambique|-19.8|34.9|100
Xinyu|China|27.8|114.9|3
Kanazawa|Japan|36.6|136.6|0
Pereira|Colombia|4.8|-75.7|19
Braga|Portugal|41.6|-8.4|81
Matola|Mozambique|-26.0|32.5|100
Ryazan|Russia|54.6|39.7|8
Lipetsk|Russia|52.6|39.6|8
Tabuk|Saudi Arabia|28.4|36.6|33
Santiago de Cuba|Cuba|20.0|-75.8|64
Puerto la Cruz|Venezuela|10.2|-64.7|60
Basel|Switzerland|47.6|7.6|157
Guwahati|India|26.2|91.8|1
Shuangyashan|China|46.7|131.4|38
Chongjin|North Korea|41.8|129.8|48
Suez|Egypt|30.0|32.5|11
Trabzon|Turkey|41.0|39.7|9
Bonn|Germany|50.7|7.1|41
Londrina|Brazil|-23.3|-51.2|4
Uyo|Nigeria|5.0|7.8|30
Astrakhan|Russia|46.3|48.1|193
Changhua|Taiwan|24.1|120.5|29
Wuwei|China|37.9|102.6|25
Kota Kinabalu|Malaysia|6.0|116.1|189
Bristol|United Kingdom|51.4|-2.6|15
Eskisehir|Turkey|39.8|30.5|9
Jian|China|27.1|115.0|3
Port Sudan|Sudan|19.6|37.2|39
Cancun|Mexico|21.2|-86.8|194
Tirunelveli|India|8.7|77.7|1
Stockton|United States of America|38.0|-121.3|14
Andijon|Uzbekistan|40.8|72.3|65
Shivamogga|India|13.9|75.6|1
Bikaner|India|28.0|73.3|1
Liaoyuan|China|42.9|125.1|38
Ujjain|India|23.2|75.8|1
Saharanpur|India|30.0|77.6|1
Uberlandia|Brazil|-18.9|-48.3|4
Salta|Argentina|-24.8|-65.4|195
Skopje|Macedonia|42.0|21.4|196
Albany|United States of America|42.7|-73.8|5
Rochester|United States of America|43.2|-77.6|5
Bhatpara|India|22.9|88.5|1
Catania|Italy|37.5|15.1|63
Gulbarga|India|17.3|76.8|1
Ife|Nigeria|7.5|4.6|30
Fargona|Uzbekistan|40.4|71.8|65
Shah Alam|Malaysia|3.1|101.5|85
Tula|Russia|54.2|37.6|8
Utrecht|Netherlands|52.1|5.1|132
Gaza|Palestine|31.5|34.4|197
Sialkote|Pakistan|32.5|74.6|6
Nagano|Japan|36.6|138.2|0
Oyo|Nigeria|7.9|3.9|30
Palu|Indonesia|-0.9|119.8|103
Tuxtla Gutierrez|Mexico|16.7|-93.2|2
Samarinda|Indonesia|-0.5|117.1|103
Saarbrucken|Germany|49.3|7.0|41
Liege|Belgium|50.6|5.6|97
Karbala|Iraq|32.6|44.0|26
Homyel|Belarus|52.4|31.0|79
Sao Jose dos Pinhais|Brazil|-25.6|-49.2|4
Kashi|China|39.5|76.0|198
Tomsk|Russia|56.5|85.0|199
Jiaojing|China|28.7|121.4|3
Irbid|Jordan|32.5|35.8|121
Kemerovo|Russia|55.3|86.1|191
Ismailia|Egypt|30.6|32.3|11
Edinburgh|United Kingdom|55.9|-3.2|15
Anqing|China|30.5|117.1|3
Davangere|India|14.5|75.9|1
Mazatlan|Mexico|29.0|-110.1|188
Canoas|Brazil|-29.9|-51.2|4
Akola|India|20.7|77.0|1
Dayton|United States of America|39.8|-84.2|5
Kikwit|Congo (Kinshasa)|-5.0|18.9|20
Mwanza|Tanzania|-2.5|32.9|52
Juiz de Fora|Brazil|-21.8|-43.4|4
Butterworth|Malaysia|5.4|100.4|85
Iligan|Philippines|8.2|124.2|18
Moshi|Tanzania|-3.3|37.3|52
Arak|Iran|34.1|49.7|16
Chandrapur|India|20.0|79.3|1
Naberezhnyye Chelny|Russia|55.7|52.3|8
Tyumen|Russia|57.1|65.5|102
Tacoma|United States of America|47.2|-122.5|14
Bloemfontein|South Africa|-29.1|26.2|51
Zhaotang|China|27.3|103.7|25
Kenitra|Morocco|34.3|-6.6|42
Reynosa|Mexico|26.1|-98.3|200
Naga|Philippines|13.6|123.2|18
Kirov|Russia|58.6|49.7|201
Durango|Mexico|24.0|-104.7|59
Hengshui|China|37.7|115.7|3
Bello|Colombia|6.3|-75.6|19
Yazd|Iran|31.9|54.4|16
Malatya|Turkey|38.4|38.3|9
Matamoros|Mexico|25.9|-97.5|200
Akron|United States of America|41.1|-81.5|5
Taoyuan|Taiwan|25.0|121.3|29
Manado|Indonesia|1.5|124.8|103
Xuchang|China|34.0|113.8|3
Feira de Santana|Brazil|-12.3|-39.0|44
Chlef|Algeria|36.2|1.3|53
Iquitos|Peru|-3.8|-73.3|17
Ado Ekiti|Nigeria|7.6|5.2|30
Panzhihua|China|26.5|101.7|25
Udaipur|India|24.6|73.7|1
Wiesbaden|Germany|50.1|8.3|41
Cheboksary|Russia|56.1|47.3|8
Keelung|Taiwan|25.1|121.7|29
Abeokuta|Nigeria|7.2|3.4|30
La Plata|Argentina|-34.9|-58.0|7
Chaoyang|China|41.6|120.4|3
Balikpapan|Indonesia|-1.3|116.8|103
Hamah|Syria|35.2|36.7|57
Shymkent|Kazakhstan|42.3|69.6|115
Al Ladhiqiyah|Syria|35.5|35.8|57
Herat|Afghanistan|34.3|62.2|43
Jambi|Indonesia|-1.6|103.6|13
Xalapa|Mexico|19.5|-96.9|2
Otsu|Japan|35.0|135.9|0
Tongling|China|31.0|117.8|3
Khomeini Shahr|Iran|32.7|51.5|16
Bilaspur|India|22.1|82.2|1
Tuticorin|India|8.8|78.1|1
Pohang|South Korea|36.0|129.4|12
Valparaiso|Chile|-33.0|-71.6|49
Stamford|United States of America|41.1|-73.5|5
Macapa|Brazil|0.0|-51.1|75
Katsina|Nigeria|13.0|7.6|30
Aurora|United States of America|39.7|-104.8|70
Sanliurfa|Turkey|37.2|38.8|9
Gold Coast|Australia|-28.1|153.4|95
Bologna|Italy|44.5|11.3|63
Likasi|Congo (Kinshasa)|-11.0|26.8|110
Colorado Springs|United States of America|38.9|-104.8|70
Bryansk|Russia|53.3|34.4|8
An Nasiriyah|Iraq|31.0|46.3|26
Bytom|Poland|50.4|18.9|78
Chaozhou|China|23.7|116.6|3
Gaya|India|24.8|85.0|1
Hisar|India|29.2|75.7|1
Dhule|India|20.9|74.8|1
Nagasaki|Japan|32.8|129.9|0
Zhaoqing|China|23.1|112.5|3
Akure|Nigeria|7.3|5.2|30
Asyut|Egypt|27.2|31.2|11
Freetown|Sierra Leone|8.5|-13.2|202
Bamenda|Cameroon|6.0|10.2|83
Kolwezi|Congo (Kinshasa)|-10.7|25.5|110
Sukkur|Pakistan|27.7|68.8|6
Ivanovo|Russia|57.0|41.0|8
Luohe|China|33.6|114.0|3
Santa Marta|Colombia|11.2|-74.2|19
Knoxville|United States of America|36.0|-83.9|5
Mariupol|Ukraine|47.1|37.6|62
Ibague|Colombia|4.4|-75.2|19
Lowell|United States of America|42.6|-71.3|5
Zuozhou|China|39.5|115.8|3
Thai Nguyen|Vietnam|21.6|105.8|32
Bandar-e-Abbas|Iran|27.2|56.3|16
Jundiai|Brazil|-23.2|-46.9|4
Kitchener|Canada|43.4|-80.5|31
Ardabil|Iran|38.3|48.3|16
Oita|Japan|33.2|131.6|0
Mataram|Indonesia|-8.6|116.1|103
Luhansk|Ukraine|48.6|39.3|62
Bari|Italy|41.1|16.9|63
Oshogbo|Nigeria|7.8|4.6|30
Shuozhou|China|39.3|112.4|3
Yanji|China|42.9|129.5|38
Oujda|Morocco|34.7|-1.9|42
Duma|Syria|33.6|36.4|57
Binjai|Indonesia|3.6|98.5|13
Gifu|Japan|35.4|136.8|0
Tanta|Egypt|30.8|31.0|11
Sohag|Egypt|26.6|31.7|11
Syracuse|United States of America|43.0|-76.2|5
Yining|China|43.9|81.4|198
Kaliningrad|Russia|54.7|20.5|203
Pasay City|Philippines|14.6|121.0|18
Kitwe|Zambia|-12.8|28.2|101
Jalalabad|Afghanistan|34.4|70.4|43
Awka|Nigeria|6.2|7.1|30
Sunchon|North Korea|39.4|125.9|48
Mawlamyine|Myanmar|16.5|97.7|35
Jingmen|China|31.0|112.1|3
Quetzaltenango|Guatemala|14.8|-91.5|126
Qazvin|Iran|36.3|50.0|16
Vina del Mar|Chile|-33.0|-71.5|49
Kursk|Russia|51.7|36.2|8
Bratislava|Slovakia|48.2|17.1|204
Leicester|United Kingdom|52.6|-1.1|15
Qitaihe|China|45.8|130.9|38
Bradford|United Kingdom|53.8|-1.7|15
Oaxaca|Mexico|17.1|-96.7|2
Oceanside|United States of America|33.2|-117.3|14
Ostrava|Czech Republic|49.8|18.2|181
Southend|United Kingdom|51.6|0.7|15
Bissau|Guinea Bissau|11.9|-15.6|205
Wakayama|Japan|34.2|135.2|0
Villahermosa|Mexico|18.0|-92.9|2
Ndola|Zambia|-13.0|28.7|101
Buraydah|Saudi Arabia|26.4|44.0|33
Huancayo|Peru|-12.1|-75.2|17
Kollam|India|8.9|76.6|1
Santa Fe|Argentina|-31.6|-60.7|98
Tsu|Japan|34.7|136.5|0
Kota Baharu|Malaysia|6.1|102.2|85
Niyala|Sudan|12.1|24.9|39
Erzurum|Turkey|39.9|41.3|9
Xuanhua|China|40.6|115.0|3
Ballari|India|15.2|76.9|1
Szczecin|Poland|53.4|14.5|78
Comilla|Bangladesh|23.5|91.2|10
Samut Prakan|Thailand|13.6|100.6|22
Pasadena|United States of America|29.7|-95.1|21
Toledo|United States of America|41.7|-83.6|5
Zanzibar|Tanzania|-6.2|39.2|52
Blida|Algeria|36.4|2.8|53
Iloilo|Philippines|10.7|122.5|18
Chiayi|Taiwan|23.5|120.4|29
Nampula|Mozambique|-15.1|39.3|100
San Lorenzo|Paraguay|-25.3|-57.5|133
Hail|Saudi Arabia|27.5|41.7|33
Southampton|United Kingdom|50.9|-1.4|15
Jingdezhen|China|29.3|117.2|3
Kocaeli|Turkey|40.8|29.9|9
Campina Grande|Brazil|-7.2|-35.9|46
Tver|Russia|56.9|35.9|8
Dezhou|China|37.5|116.3|3
Ahmednagar|India|19.1|74.8|1
Campos|Brazil|-21.7|-41.3|4
Brno|Czech Republic|49.2|16.6|181
Wichita|United States of America|37.7|-97.3|21
Qaraghandy|Kazakhstan|49.9|73.1|115
Chengde|China|41.0|117.9|3
Caxias do Sul|Brazil|-29.2|-51.2|4
Zhoukou|China|33.6|114.6|3
Putian|China|25.4|119.0|3
Kahramanmaras|Turkey|37.6|36.9|9
Nizhny Tagil|Russia|57.9|60.0|102
Changping|China|40.2|116.2|3
Port Louis|Mauritius|-20.2|57.5|206
Damanhur|Egypt|31.1|30.5|11
Pasto|Colombia|1.2|-77.3|19
Kassala|Sudan|15.5|36.4|39
Linxia|China|35.6|103.2|25
Resistencia|Argentina|-27.5|-59.0|98
Murcia|Spain|38.0|-1.1|40
Bengkulu|Indonesia|-3.8|102.3|13
Longyan|China|25.2|117.0|3
Bakersfield|United States of America|35.4|-119.0|14
Tallinn|Estonia|59.4|24.7|207
Foz do Iguacu|Brazil|-25.5|-54.5|4
Manizales|Colombia|5.1|-75.5|19`;
// WORDS: emoji, then the words that bring it up. From emojilib (MIT).
const WORDS=`💀 skull dead creepy
👹 ogre monster mask demon
👺 goblin
👻 ghost scary halloween spooky
👽 alien ufo paul
🤖 robot computer machine bot
💥 collision explode explosion
💫 dizzy shoot
🕳️ hole embarrassing
💣 bomb boom terrorism
💤 zzz tired sleepy dream
🤝 handshake agreement shake
🤳 selfie phone
🦵 leg kick limb
🦶 foot stomp
👂 ear hear listen
👃 nose smell sniff
🧠 brain smart intelligent
🦷 tooth teeth dentist
🦴 bone skeleton
👀 eyes stalk peek
👁️ eye stare
👅 tongue playful
👄 mouth
👶 baby toddler
🧒 child young
🕵️ detective spy
💂 guard protect
🤴 prince royal
👸 princess blond queen
🦸 superhero marvel
🦹 supervillain
🧙 mage magic
🧚 fairy wings
🧛 vampire blood twilight
🧜 merperson
🧝 elf magical
🧞 genie wishes
🧟 zombie
⛷️ skier snow
🏂 snowboarder
💏 kiss
👪 family parents mom mother
👣 footprints feet tracking walking
🐒 monkey
🦍 gorilla circus
🦧 orangutan
🐕 dog friend faithful doge
🐩 poodle
🐺 wolf wild
🦊 fox
🦝 raccoon
🐈 cat pet meow
🦁 lion
🐅 tiger roar
🐆 leopard
🐎 horse luck gamble
🦄 unicorn
🦓 zebra stripes safari
🦌 deer horns venison
🐄 cow beef moo
🐖 pig
🐗 boar
🐏 ram sheep
🐑 ewe wool shipit
🐐 goat
🐪 camel hump
🦙 llama alpaca
🦒 giraffe spots
🐘 elephant
🦏 rhinoceros horn
🦛 hippopotamus
🐁 mouse
🐀 rat
🐹 hamster
🐇 rabbit
🐿️ chipmunk
🦔 hedgehog spiny
🦇 bat
🐻 bear
🐨 koala
🐼 panda
🦥 sloth
🦦 otter
🦨 skunk
🦘 kangaroo australia joey hop marsupial
🦡 badger honey
🦃 turkey
🐔 chicken cluck
🐓 rooster
🐦 bird tweet
🐧 penguin
🕊️ dove
🦅 eagle
🦆 duck mallard
🦢 swan
🦉 owl hoot
🦩 flamingo
🦚 peacock peahen
🦜 parrot
🐸 frog croak toad
🐊 crocodile reptile alligator
🐢 turtle tortoise
🦎 lizard
🐍 snake hiss python
🐉 dragon myth
🦕 sauropod dinosaur brachiosaurus brontosaurus diplodocus
🐋 whale
🐬 dolphin flipper fins
🐟 fish
🐡 blowfish
🦈 shark jaws
🐙 octopus creature
🐌 snail shell
🦋 butterfly caterpillar
🐛 bug
🐜 ant
🐝 honeybee
🦗 cricket chirp
🕷️ spider arachnid
🦂 scorpion
🦟 mosquito malaria
🦠 microbe covid amoeba germs virus
💐 bouquet flowers
🏵️ rosette flower military
🌹 rose
🌺 hibiscus
🌻 sunflower
🌼 blossom
🌷 tulip
🌱 seedling grass lawn
🌵 cactus
🌿 herb weed
☘️ shamrock irish clover
🍇 grapes
🍈 melon
🍉 watermelon picnic
🍊 tangerine
🍋 lemon
🍌 banana
🍍 pineapple
🥭 mango
🍐 pear
🍑 peach
🍒 cherries
🍓 strawberry
🍅 tomato
🥥 coconut
🥑 avocado
🍆 eggplant aubergine
🥔 potato tuber vegatable starch
🥕 carrot
🥒 cucumber pickle
🥦 broccoli
🧄 garlic
🧅 onion cook
🍄 mushroom
🥜 peanuts nut
🌰 chestnut squirrel
🍞 bread wheat toast
🥐 croissant french
🥨 pretzel twisted
🥯 bagel bakery schmear
🥞 pancakes breakfast flapjacks hotcakes
🧇 waffle brunch
🥓 bacon pork
🍔 hamburger meat cheeseburger mcdonalds
🍕 pizza italy
🥪 sandwich lunch
🌮 taco mexican
🌯 burrito
🧆 falafel mediterranean
🥚 egg
🍳 cooking skillet
🍿 popcorn films
🧈 butter
🧂 salt condiment shaker
🍝 spaghetti italian pasta
🍢 oden skewer
🍣 sushi rice
🍡 dango barbecue
🥟 dumpling empanada pierogi potsticker gyoza
🦀 crab crustacean
🦞 lobster bisque claws
🦐 shrimp seafood
🦑 squid
🦪 oyster
🍩 doughnut donut
🍪 cookie oreo chocolate
🍰 shortcake
🧁 cupcake
🥧 pie pastry
🍬 candy snack lolly
🍭 lollipop
🍮 custard dessert pudding flan
🍶 sake wine
🧉 mate tea
🧊 ice
🥢 chopsticks
🥄 spoon tableware
🏺 amphora vase
🧭 compass magnetic navigation orienteering
⛰️ mountain
🌋 volcano disaster
🏕️ camping outdoors
🏜️ desert warm saharah
🏟️ stadium venue
🧱 brick bricks
🏘️ houses buildings
🏠 house
🏥 hospital surgery
🏦 bank enterprise
🏨 hotel accomodation checkin
🏫 school teach
🏭 factory smoke industry pollution
🏰 castle royalty
💒 wedding
⛪ church christ
🕌 mosque islam worship minaret
🕍 synagogue judaism
🕋 kaaba mecca
⛲ fountain fresh
⛺ tent
🌁 foggy
🏙️ cityscape
🌅 sunrise morning
🌇 sunset dawn
🚂 locomotive
🚆 train
🚇 metro mrt underground tube
🚉 station public
🚊 tram
🚝 monorail
🚌 bus car
🚎 trolleybus bart
🚐 minibus
🚑 ambulance
🚕 taxi uber
🚗 automobile
🚜 tractor farming agriculture
🏍️ motorcycle race
🚲 bicycle exercise bike hipster
🛹 skateboard board
🛣️ motorway road cupertino interstate highway
🚧 construction progress caution
⚓ anchor
⛵ sailboat sailing
🛶 canoe boat paddle
🚤 speedboat
⛴️ ferry
🚢 ship titanic deploy
✈️ airplane
🪂 parachute glide
💺 seat sit
🚁 helicopter
🛰️ satellite communication gps orbit spaceflight iss
🚀 rocket nasa launch staffmode
🧳 luggage packing
⌚ watch
⏱️ stopwatch deadline
🌡️ thermometer temperature
☀️ sun brightness
⭐ star
☁️ cloud sky
🌪️ tornado twister
🌫️ fog
🌀 cyclone swirl vortex spiral whirlpool spin
🌈 rainbow
☂️ umbrella
❄️ snowflake season
☃️ snowman frozen
☄️ comet space
💧 droplet
🎆 fireworks
🎇 sparkler stars
🧨 firecracker dynamite explosive
✨ sparkles shine shiny
🎈 balloon celebration party
🎀 ribbon bowtie
🎫 ticket pass event
🏆 trophy ftw ceremony
⚾ baseball balls
🥎 softball
🏀 basketball nba
🏐 volleyball
🎾 tennis
🎳 bowling
🥍 lacrosse stick
🏸 badminton
🎿 skis
🛷 sled sleigh luge toboggan
🪁 kite
🕹️ joystick
🃏 joker
🧵 thread needle sewing spool string
🧶 yarn ball crochet knit
👓 glasses nerdy geek dork eyesight
🕶️ sunglasses
🥽 goggles safety
👔 necktie shirt suitup
👖 jeans
🧣 scarf neck
🧤 gloves
🧥 coat jacket
🧦 socks stockings
👗 dress
👘 kimono
🥻 sari
🩲 briefs clothing
🩳 shorts
👙 bikini swimming
👛 purse
👜 handbag accessory
🎒 backpack student
👑 crown king kod leader lord
💄 lipstick
💍 ring propose engagement
📢 loudspeaker volume
📣 megaphone sound speaker
🎤 microphone
🎧 headphone
📻 radio podcast
🎷 saxophone jazz blues
🎸 guitar
🎺 trumpet brass
🎻 violin orchestra symphony
🪕 banjo instructment
🥁 drum drumsticks snare
☎️ telephone
📟 pager bbcall
💻 laptop screen display monitor
🖨️ printer ink
⌨️ keyboard
🖲️ trackball trackpad
📀 dvd disk disc
🧮 abacus calculation
📺 television
📷 camera gadgets
📼 videocassette record
🕯️ candle fire wax
📚 books literature
📓 notebook stationery
📒 ledger notes
📜 scroll ancient
📰 newspaper press headline
🏷️ label sale tag
🧾 receipt accounting expenses
✉️ envelope postal
📦 package mail cardboard moving
📮 postbox
✏️ pencil
🖊️ pen
🖌️ paintbrush drawing creativity
🖍️ crayon
📝 memo
💼 briefcase
📅 calendar schedule
📋 clipboard
📌 pushpin
📎 paperclip
✂️ scissors
🗑️ wastebasket bin rubbish toss
🪓 axe chop
⛏️ pick tools dig
🗡️ dagger weapon
🛡️ shield security
⚙️ gear cog
🗜️ clamp
⛓️ chains arrest
🧰 toolbox diy fix maintainer mechanic
🧲 magnet attraction
⚗️ alembic distilling
🧬 dna biologist genetics life
💉 syringe drugs nurse
💊 pill medicine pharmacy drug
🩺 stethoscope
🚪 door entry exit
🛏️ bed rest sleep
🪑 chair furniture
🚽 toilet washroom potty
🚿 shower clean bathroom
🛁 bathtub
🪒 razor cut
🧹 broom cleaning sweeping witch
🧺 basket laundry
🧼 soap bar bathing lather
🧽 sponge absorbing porous
🚬 cigarette kills tobacco joint
⚰️ coffin graveyard cemetery casket funeral
🗿 moai
🚻 restroom refresh
🛃 customs passport border
🚫 prohibited denied forbid disallow
☢️ radioactive nuclear
☣️ biohazard danger
🕎 menorah jewish hanukkah candles
⛎ ophiuchus constellation astrology
🎦 cinema curtain stage
♾️ infinity forever
❇️ sparkle
🫁 lungs breathe
🥷 ninja ninjutsu skills
🦬 bison
🦣 mammoth tusks
🦫 beaver rodent
🦤 dodo
🪶 feather
🦭 seal
🪲 beetle insect
🪳 cockroach pests
🪰 fly
🪱 worm
🫐 blueberries
🫒 olive
🫓 flatbread flour
🫔 tamale masa
🫕 fondue cheese pot
🫖 teapot
🪨 rock stone
🪵 wood timber trunk
🛖 hut structure
🪅 pinata mexico
🪢 knot rope
🪗 accordion
🪙 coin currency
🪃 boomerang
🪛 screwdriver
🪝 hook
🪜 ladder
🛗 elevator lift
🪞 mirror reflection
🪟 window scenery
🪠 plunger
🪣 bucket
🪥 toothbrush hygiene dental
🪦 headstone death rip grave
🪧 placard announcement
🧌 troll mystical
🪸 coral ocean reef
🪷 lotus calm meditation
🫘 beans
🫙 jar container sauce
🛞 wheel transport
🪬 hamsa
🩼 crutch assist
🫧 bubbles carbonation sparkling
🫎 moose shrek canada sweden sven
🫏 donkey eeyore mule
🪽 wing angel birds flying
🪿 goose silly jemima goosebumps
🪼 jellyfish sting tentacles
🪻 hyacinth lavender
🪇 maracas percussion
🪈 flute bamboo
🪯 khanda sikhism
🛜 wireless wifi contactless
🤩 smile starry grinning
😹 haha
🤣 lol rolling floor laughing rofl
😰 sweat nervous
😿 cry tears weep upset
🙃 flipped
😉 mischievous
🫢 secret
😳 shy
👼 heaven halo
🏩 affection dating
🩷 valentines
🫰 heart expensive
☺️ blush massage
😛 prank childish
🤪 goofy
🤑 rich
💰 dollar payment coins
💴 money sales
🤗 hug
🤭 whoops
🫨 shock blurry
❕ surprise wow
📴 quiet mute silence
🤫 shhh
🤔 hmmm
🤐 sealed zipper
🤨 distrust scepticism
😐 indifference meh
😑 indifferent
😒 bored
🙄 eyeroll frustrated
😬 grimace
🤥 lie pinocchio
😌 relaxed
😥 phew
😔 depressed
🤒 sick
😷 ill
🤕 injured clumsy bandage
🩸 hurt period harm wound
🤢 vomit gross
🤧 gesundheit sneeze
🥵 feverish
🫠 heat
🥶 freezing
🥴 intoxicated
😵 spent unconscious
😲 xox surprised
🤯 shocked mind blown
🤠 cowgirl
🎓 hat college degree university graduation
🥳 woohoo
🐚 beach
🧐 stuffy wealthy
❔ huh doubts
😟 concern
🙁 frowning
🤦 disappointed
😮 impressed
😯 woo shh
🥺 begging mercy
😧 stunned
🙀 scared munch scream
😨 terrified
😭 sobbing
🙊 omg
❓ confused doubt
💦 oops water drip
😫 whine
😤 gas
💢 mad
😡 hate
😠 annoyed
🤬 swearing cursing
😈 devil
☠️ poison deadly
🏴 pirate
🖤 evil
💩 hankey shitface fail turd shit
👾 game arcade
😺 cats
😼 smirk
💋 lips
❣️ decoration
💔 sorry break heartbreak
🤎 coffee
🤍 pure
💯 score century exam quiz test hundred
💨 wind air shoo fart puff
💬 bubble
🗨️ message talk chatting
🗯️ caption speech thinking
👋 wave goodbye solong farewell hello
🙌 gesture hooray yea
🫱 palm
🤚 fingers raised backhand
🫷 highfive pressing
✋ ban
🖖 spock
👌 limbs
🤏 tiny
🤌 size
✌️ ohyeah peace victory
🤞 lucky
🤙 shaka
👈 direction
🖕 rude middle flipping
👍 thumbsup accept
☑️ agree confirm
👎 thumbsdown dislike
✊ grasp
👊 violence fist hit attack
🤛 fistbump
👏 praise applause congrats yay
🤲 cupped prayer
🙏 hope wish namaste pray appreciate
🎼 compose treble clef
💅 beauty manicure finger nail slay
💪 arm flex strong biceps
🦾 accessibility
👦 guy
👧 teenager
👱 hairstyle
👨 mustache father dad sir
〰️ moustache line
🧔 bewhiskered
👩 girls lady
👴 elder senior
🙍 worried
🙅 decline
🙇 respectiful
🤷 regardless
👮 cop
👷 labor build
👳 headdress
🧕 hijab mantilla tichel
🤵 couple marriage groom
👰 bride
🤱 nursing
🎅 festival
🤶 xmas
🌊 sea tsunami
🍺 relax pub
🧍 still
🧎 respectful
🕺 dancer
🕴️ suit levitate hover jump
👯 perform costume
🧖 spa
🤺 fencing sword
🏇 betting competition gambling
🎱 pool
🏋️ training
🚳 cyclist
🤸 gymnastic
🤹 performance
☯️ balance
🧘 meditate
👭 pair friendship
👬 bromance
🗣️ user
🎙️ sing recording artist talkshow
👥 group
🏉 team
🦮 blind
🍼 milk
🐽 oink
🐣 born
🦖 extinct tyrannosaurus
🐠 swim nemo
🐞 ladybug
🕸️ silk
🧫 bacteria biology
🥀 plant
🏝️ mojito tropical
🍂 leaves
🍃 tree
🍎 mac
🌶️ spicy chilli chili
🥬 cabbage kale
🥗 lettuce healthy
🫚 spice gingerbread
🧀 chadder swiss
🍖 drumstick
🥩 lambchop porkchop
🍟 chips
🌭 frankfurter
🧸 stuffed plush
🥙 gyro
🍴 kitchen cutlery
🥘 casserole paella
🥫 soup tomatoes
🥣 cereal oatmeal porridge
🎭 drama acting theater
🍱 box
🍘 senbei
🍙 onigiri omusubi
🍚 asian
🍛 indian
🍜 noodle ramen
🍤 appetizer
🍥 narutomaki kamaboko surimi
🥮 autumn
🍯 sweet bees
🥠 prophecy
🥡 leftovers
🎂 cake
🥛 beverage
☕ caffeine latte espresso mug
🍵 bowl
💷 british sterling england
🍸 drunk alcohol
🍷 booze
🍾 bottle
🍹 cocktail
🥂 celebrate cheers champagne
🥃 liquor bourbon scotch whisky
🥤 soda
🍽️ eat meal dinner restaurant
🌍 globe world
🌐 earth international interweb
🌎 usa
🌏 east
🗺️ location
🏞️ environment
🏖️ sunny sand
🎟️ concert entrance
🏛️ art
🏗️ wip working
🏚️ abandon evict broken
🏢 bureau
🥼 doctor experiment scientist chemist
🏧 cash
🏪 shopping groceries
🛍️ mall buy purchase
🗽 american newyork
⛩️ temple kyoto
🌃 evening downtown
🌄 vacation
🌉 sanfrancisco
♨️ bath
🎢 carnival playground
🎡 londoneye
💈 hair salon style
🚅 speed
🚋 carriage
🚚 cars
⚖️ law fairness weight
🚔 legal enforcement
🚛 express
🏎️ formula
🛵 vespa sasha
🛢️ barrell
⛽ petroleum
🚨 police emergency pinged
🚥 signal
🚦 driving
🛳️ yacht cruise
🛩️ flight
🛫 airport landing
🛬 boarding
🚠 ski
🛎️ service
⌛ clock
⏳ oldschool countdown
⛔ limit
⏰ wake
⏲️ alarm
🌑 planet
🪐 outerspace
⛅ cloudy
⛈️ lightning
⚡ thunder zap
🌬️ gust
🌂 rain drizzle
☔ rainy
🎁 christmas birthday present
🚱 faucet tap
🎃 pumpkin
🎄 december
🎉 congratulations tada
🎋 branch tanzaku
🪀 toy
🎏 koinobori carp
🎐 ding bell
🎑 tsukimi
🧧 gift
🎗️ cause support awareness
🪖 army
⚽ football
🏈 nfl
🥏 frisbee ultimate
🏓 pingpong
🥊 fighting
🥋 judo karate taekwondo
🎣 hobby
🎽 pageant
🎯 target bullseye
🧿 bead charm
🎮 console controller
🎰 bet vegas casino
🎲 dice tabletop
🧩 interlocking puzzle piece
♠️ poker cards suits
♟️ expendable
🖼️ photography
🎨 design paint colors
🦺 protection
👕 cloth casual tee
👝 bag
👟 shoes sneakers
🥾 backpacking hiking
🥿 ballet slipper
👠 pumps stiletto
🩰 dance
🎩 gentleman
🧢 cap
📿 dhikr religious
💎 diamond jewelry ruby
💠 gem jewel crystal fancy
📯 instrument
🎶 music
🎵 tone
🎚️ scale
🎛️ dial
🎹 piano
📱 apple
📲 iphone incoming
🖥️ computing
🖱️ click
💽 data
📑 save favorite order tidy
🎥 film
🎞️ movie
📽️ video
➿ tape cassette
💡 electricity
🪔 lighting
📔 classroom
📕 library knowledge textbook
📖 book
💵 bill
💸 bills
💲 buck
📤 inbox
🗳️ election vote
🖋️ writing
📂 load
🗂️ organizing
📆 planning
📈 recovery
〽️ economics
📉 recession
📍 map
📏 calculate length
✖️ math
📐 architect
🗄️ filing
🚯 trash garbage
🗝️ lock password
⚒️ create
🧪 chemistry lab
📡 future
🩹 heal
🛋️ chill
🧴 moisturizer sunscreen
🧷 diaper
🧻 roll
🧯 quench
🛒 trolley
⚱️ die ashes
🚰 liquid
♿ disabled
🚺 loo
🛂 custom
⚠️ exclamation
㊙️ privacy sshh
🚷 rules crossing
⚛️ physics
🕉️ hinduism buddhism jainism
✝️ christianity
☦️ suppedaneum
☮️ hippie
⏩ continue
⏭️ forward
⏸️ pause
⏮️ backward
📶 reception connection bluetooth bars
⚜️ decorative scout
✔️ tick nike
❌ delete remove
❎ deny
➕ addition increase
➖ subtract less
➰ scribble squiggle
✴️ polygon
⁉️ wat punctuation
©️ license
®️ alphabet
™️ brand
◾ icon
🏁 finishline gokart
🚩 milestone
🏳️ losing loser lost surrender
🏴󠁧󠁢󠁥󠁮󠁧󠁿 english
🏴󠁧󠁢󠁳󠁣󠁴󠁿 scottish
🏴󠁧󠁢󠁷󠁬󠁳󠁿 welsh
🥲 pretend
🥸 pretent brows
🫀 heartbeat
🫂 care
🪴 greenery
🧋 taiwan boba straw
🛼 footwear
🪄 supernature power
🪆 matryoshka
🪡 stitches
⚧️ transgender lgbtq
🫣 frightening
🫡 respect salute
🫥 invisible lonely isolation
🫤 skeptic confuse
🥹 touched gratitude
🫳 drop
🫴 demand
🫵 recruit
🫶 appreciation
🫦 flirt pain worry
🫃 belly
🫗 cup
🛝 park
🪩 disco
🪫 drained
🩶 silver monochrome
🫛 cozy
🪭 flamenco
🪮 afro comb`;
