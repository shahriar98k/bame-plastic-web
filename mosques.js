/* mosques.js — মসজিদ: ঢাকায় ৩৬টি নতুন মসজিদ + হাতিরঝিল ইসলামিক সেন্টার; কাপ্তাইয়ে ৫টি নতুন মসজিদ + জেটিঘাট মসজিদ বদল।
   - সব জায়গার তালিকা নিচের SITES টেবিলে (একই তথ্য MOSQUE_PLACEMENT_REPORT.md-এ)।
   - মডেল: models/mosque-<key>-v1.glb (পাশে -lod.glb)। কাছে গেলে তবেই লোড হয়।
   - game1.js বদলানো হয়নি। বায়তুল মোকাররম ও কাপ্তাইয়ের বড় মসজিদ ছোঁয়া হয়নি।
   - ডিবাগ: window.BPMOS (list, report, goto) */
(function(){
if(window.__MOS||typeof sc==='undefined'||typeof THREE==='undefined'||typeof XBB==='undefined'||!THREE.GLTFLoader)return;
window.__MOS=1;
const KM=!!window.KMODE;
/* model key -> footprint (W x D metres at scale 1, after baking) */
const MD={cartoon:{W:13.34,D:14},golden:{W:13.55,D:16},orange:{W:16.9,D:18},lattice:{W:26,D:26},bismillah:{W:38.55,D:40},green4:{W:34,D:34},cami:{W:37.57,D:44},icenter:{W:54,D:40.06},takia:{W:22,D:14.78}};
/* id, map, area, area_bn, label, model, category, x, z, rotY, scale, plotHalfW, plotHalfD */
const SITES=[
["DHK-01", "d", "Shahbag", "শাহবাগ", "", "golden", "small", -1505.5, -847.6, 1.5246, 0.95, 9.9, 11.1],
["DHK-02", "d", "Dhaka University", "ঢাকা বিশ্ববিদ্যালয়", "", "cami", "medium", -957.7, -259.7, -0.9051, 0.5, 13.4, 15],
["DHK-03", "d", "Motijheel", "মতিঝিল", "", "orange", "medium", 1160.5, 904.2, -1.5689, 1.05, 12.9, 13.5],
["DHK-04", "d", "Kakrail", "কাকরাইল", "", "cartoon", "small", 131.2, -944.7, -2.1493, 0.95, 9.8, 10.1],
["DHK-05", "d", "Karwan Bazar", "কারওয়ান বাজার", "", "orange", "medium", -1763.4, -2052.5, -1.2281, 1.2, 14.1, 14.8],
["DHK-06", "d", "Moghbazar-Mouchak", "মগবাজার", "", "cami", "small", 185.6, -1409.3, 2.4738, 0.4, 11, 12.3],
["DHK-07", "d", "Farmgate", "ফার্মগেট", "", "orange", "small", -2364, -2967.3, 0.0563, 0.85, 10.7, 11.1],
["DHK-08", "d", "Bijoy Sarani", "বিজয় সরণি", "", "bismillah", "small", -2827, -3737.4, 1.7082, 0.45, 12.2, 12.5],
["DHK-09", "d", "Agargaon", "আগারগাঁও", "", "cami", "medium", -3064.8, -5109.8, -1.2915, 0.7, 17.1, 19.4],
["DHK-10", "d", "Satmasjid Road (Mohammadpur)", "সাতমসজিদ রোড", "", "cami", "landmark", -3409.5, -2217.8, 2.0521, 1, 23.8, 27],
["DHK-11", "d", "Outer Circular Road (Malibagh)", "মালিবাগ", "", "lattice", "small", 887.9, -740.4, 1.0847, 0.6, 11.3, 11.3],
["DHK-12", "d", "Khilgaon", "খিলগাঁও", "", "cartoon", "small", 1673.4, -1237.2, -1.509, 0.9, 9.5, 9.8],
["DHK-13", "d", "Banasree", "বনশ্রী", "", "orange", "small", 4562.5, -1983.7, 2.9628, 0.8, 10.3, 10.7],
["DHK-14", "d", "Basabo", "বাসাবো", "", "lattice", "small", 2727, -3305.7, 3.0649, 0.6, 11.3, 11.3],
["DHK-15", "d", "Jatrabari", "যাত্রাবাড়ী", "", "green4", "medium", 1925.4, 2235.4, -0.6236, 0.8, 17.6, 17.6],
["DHK-16", "d", "Doyagonj", "দয়াগঞ্জ", "", "bismillah", "small", 1689.1, 2456.7, -2.7464, 0.45, 12.2, 12.5],
["DHK-17", "d", "Bangshal (Old Dhaka)", "বংশাল", "", "golden", "small", -213.8, 1681.1, 1.559, 0.8, 8.9, 9.9],
["DHK-18", "d", "Armanitola (Old Dhaka)", "আর্মানিটোলা", "", "lattice", "medium", -671.2, 2190.7, -2.4168, 0.95, 16.4, 16.4],
["DHK-19", "d", "Mitford", "মিটফোর্ড", "", "cartoon", "small", -1076.7, 2417.9, 2.7092, 0.85, 9.2, 9.4],
["DHK-20", "d", "Azimpur", "আজিমপুর", "", "bismillah", "small", -3237.1, 1363.8, -0.7169, 0.45, 12.2, 12.5],
["DHK-21", "d", "Mirpur Road (Dhanmondi side)", "ধানমন্ডি", "", "cartoon", "medium", -3999.2, -3325.6, 2.0711, 1.55, 14.3, 14.8],
["DHK-22", "d", "Bosila", "বছিলা", "", "lattice", "small", -5353.1, -2142.9, -1.332, 0.58, 11, 11],
["DHK-23", "d", "Shewrapara", "শেওড়াপাড়া", "", "green4", "small", -3537.5, -6483.8, -1.1954, 0.45, 11.2, 11.2],
["DHK-24", "d", "Kazipara", "কাজীপাড়া", "", "bismillah", "small", -3901.2, -7408.6, -1.2013, 0.5, 13.1, 13.5],
["DHK-25", "d", "Mirpur 10", "মিরপুর ১০", "", "cami", "medium", -4275, -8404.9, -1.3147, 0.5, 13.4, 15],
["DHK-26", "d", "Mirpur 11", "মিরপুর ১১", "", "cartoon", "small", -4577.3, -9588.9, -1.3239, 0.95, 9.8, 10.1],
["DHK-27", "d", "Rupnagar (Mirpur)", "রূপনগর", "", "green4", "small", -4656.8, -9947.8, -1.4072, 0.45, 11.2, 11.2],
["DHK-28", "d", "Pallabi", "পল্লবী", "", "golden", "small", -4683.5, -10348.2, -1.5511, 0.9, 9.6, 10.7],
["DHK-29", "d", "Kalshi", "কালশী", "", "orange", "small", -3421.5, -10348, 1.6311, 0.82, 10.4, 10.9],
["DHK-30", "d", "Uttara South", "উত্তরা দক্ষিণ", "", "cartoon", "small", -3536.4, -11622.8, -0.5227, 0.92, 9.6, 9.9],
["DHK-31", "d", "Uttara Central", "উত্তরা মধ্য", "", "green4", "small", -5998.2, -14648, -1.9742, 0.45, 11.2, 11.2],
["DHK-32", "d", "Uttara North", "উত্তরা উত্তর", "", "lattice", "medium", -5821, -15117.8, -1.5131, 0.72, 13.4, 13.4],
["DHK-33", "d", "Demra Road", "ডেমরা", "", "golden", "small", 4154, 2164.3, 0.3428, 0.82, 9.1, 10.1],
["DHK-34", "d", "Sher-e-Bangla Nagar side (Tejgaon Link)", "তেজগাঁও", "", "lattice", "medium", -2098.5, -3501.6, -3.0568, 1, 17, 17],
["DHK-35", "d", "Paltan", "পল্টন", "", "cartoon", "small", -89.5, 503.2, -0.0505, 0.9, 9.5, 9.8],
["DHK-36", "d", "Gendaria", "গেন্ডারিয়া", "", "bismillah", "small", 341, 2089.9, -0.7624, 0.44, 12, 12.3],
["DHK-37", "d", "Dhaka main road", "", "আল-হেরা মসজিদ", "cami", "small", -1128.6, -2258.2, 0.6233, 0.4, 11, 12.3],
["DHK-38", "d", "Dhaka main road", "", "আল-ফারুক মসজিদ", "green4", "small", -1255.7, -1615.3, 0.3097, 0.45, 11.2, 11.2],
["DHK-39", "d", "Dhaka main road", "", "ইসলামিয়া মসজিদ", "orange", "small", -794.5, -1781.9, 0.3307, 0.8, 10.3, 10.7],
["DHK-40", "d", "Dhaka main road", "", "নূরানী জামে মসজিদ", "lattice", "medium", -2894.9, -2851.8, -3.0891, 0.72, 13.4, 13.4],
["DHK-41", "d", "Dhaka main road", "", "আল-মদিনা মসজিদ", "bismillah", "small", 240.7, -1822.5, -1.5877, 0.45, 12.2, 12.5],
["DHK-42", "d", "Dhaka main road", "", "বায়তুল মামুর মসজিদ", "golden", "small", -1368.6, -3515.2, -0.1517, 0.9, 9.6, 10.7],
["DHK-43", "d", "Dhaka main road", "", "আল-নূর মসজিদ", "cami", "small", -3287.2, -3533.9, -3.0602, 0.4, 11, 12.3],
["DHK-44", "d", "Dhaka main road", "", "দারুস সালাম জামে মসজিদ", "golden", "medium", -2792.8, -1018.1, -1.3549, 1.15, 11.8, 13.2],
["DHK-45", "d", "Dhaka main road", "", "রহমানিয়া মসজিদ", "lattice", "small", 323.4, -2147.6, 1.0581, 0.6, 11.3, 11.3],
["DHK-46", "d", "Dhaka main road", "", "হেদায়েত মসজিদ", "green4", "small", -2082.3, -733.5, -0.1374, 0.45, 11.2, 11.2],
["DHK-47", "d", "Dhaka main road", "", "বায়তুল ফালাহ মসজিদ", "cartoon", "small", -1133.8, -2798.4, -1.7258, 0.9, 9.5, 9.8],
["DHK-48", "d", "Dhaka main road", "", "বায়তুল হামদ মসজিদ", "bismillah", "small", -1217.9, -4732.2, 2.0412, 0.45, 12.2, 12.5],
["DHK-49", "d", "Dhaka main road", "", "উমর ফারুক (রা.) মসজিদ", "golden", "small", -3605.5, -4782.1, 0.2989, 0.9, 9.6, 10.7],
["DHK-50", "d", "Dhaka main road", "", "বায়তুল মোকাদ্দাস জামে মসজিদ", "cami", "medium", -1685.2, -3459.7, -3.1222, 0.5, 13.4, 15],
["DHK-51", "d", "Dhaka main road", "", "বায়তুস সালাম মসজিদ", "cartoon", "small", 1120.2, -3646.3, 1.0877, 0.9, 9.5, 9.8],
["DHK-52", "d", "Dhaka main road", "", "বায়তুল জান্নাত মসজিদ", "orange", "small", 1528.5, -3792.4, -0.5131, 0.8, 10.3, 10.7],
["DHK-53", "d", "Dhaka main road", "", "আল-আকসা মসজিদ", "lattice", "small", 845.8, -3011.4, -2.0746, 0.6, 11.3, 11.3],
["DHK-54", "d", "Dhaka main road", "", "বায়তুল আমান জামে মসজিদ", "green4", "medium", -1930.7, -2518.4, -1.2281, 0.55, 13.4, 13.4],
["DHK-55", "d", "Dhaka main road", "", "তাকওয়া মসজিদ", "green4", "small", -94.3, -1711.4, -0.7611, 0.45, 11.2, 11.2],
["DHK-56", "d", "Dhaka main road", "", "আবু বকর সিদ্দিক (রা.) মসজিদ", "bismillah", "small", 698.5, -998.6, 2.4223, 0.45, 12.2, 12.5],
["DHK-57", "d", "Dhaka main road", "", "মদিনাতুল উলুম মসজিদ", "cami", "small", -5234.7, -1431.1, 1.7943, 0.4, 11, 12.3],
["DHK-58", "d", "Dhaka main road", "", "আল-আমিন মসজিদ", "lattice", "small", -459.8, -1175.8, -1.3495, 0.6, 11.3, 11.3],
["DHK-59", "d", "Dhaka main road", "", "নূর-ই-মদিনা মসজিদ", "cartoon", "small", -4329.1, -4376.6, -1.1997, 0.9, 9.5, 9.8],
["DHK-60", "d", "Dhaka main road", "", "কুবা জামে মসজিদ", "green4", "medium", 786.2, 1138.6, -0.1499, 0.55, 13.4, 13.4],
["DHK-61", "d", "Dhaka main road", "", "বায়তুন নূর জামে মসজিদ", "green4", "landmark", 786.6, -1871.2, -0.1445, 0.85, 19.4, 19.4],
["DHK-62", "d", "Dhaka main road", "", "আল-হেরা মসজিদ", "cami", "small", -975.1, -4404.8, -1.0081, 0.4, 11, 12.3],
["DHK-63", "d", "Dhaka main road", "", "আল-ফারুক মসজিদ", "lattice", "small", -6024.5, -3083, 2.3855, 0.6, 11.3, 11.3],
["DHK-64", "d", "Dhaka main road", "", "ইসলামিয়া মসজিদ", "bismillah", "small", -1581.8, -3117, -1.6483, 0.45, 12.2, 12.5],
["DHK-65", "d", "Dhaka main road", "", "নূরানী মসজিদ", "green4", "small", 1816, -201.6, 1.5133, 0.45, 11.2, 11.2],
["DHK-66", "d", "Dhaka main road", "", "আল-মদিনা মসজিদ", "cartoon", "small", -2806.4, -1852.1, -1.5753, 0.9, 9.5, 9.8],
["DHK-67", "d", "Dhaka main road", "", "বায়তুল মামুর মসজিদ", "cami", "small", 3726.1, -2850.6, 2.0467, 0.4, 11, 12.3],
["DHK-68", "d", "Dhaka main road", "", "আল-নূর মসজিদ", "lattice", "small", -2776, 2054.7, 2.4401, 0.6, 11.3, 11.3],
["DHK-69", "d", "Dhaka main road", "", "দারুস সালাম মসজিদ", "bismillah", "small", -3300.4, -5886.9, -1.1947, 0.45, 12.2, 12.5],
["DHK-70", "d", "Dhaka main road", "", "রহমানিয়া জামে মসজিদ", "cami", "medium", 1853.7, -646, -1.4246, 0.5, 13.4, 15],
["DHK-71", "d", "Dhaka main road", "", "হেদায়েত মসজিদ", "green4", "small", -1727.1, 2359.6, 3.1352, 0.45, 11.2, 11.2],
["DHK-72", "d", "Dhaka main road", "", "বায়তুল ফালাহ মসজিদ", "cartoon", "small", -2152.2, -3866.2, -1.7261, 0.9, 9.5, 9.8],
["DHK-73", "d", "Dhaka main road", "", "বায়তুল হামদ মসজিদ", "bismillah", "small", 2192.3, -3464.1, -0.3339, 0.45, 12.2, 12.5],
["DHK-74", "d", "Dhaka main road", "", "উমর ফারুক (রা.) জামে মসজিদ", "orange", "medium", -2089.5, -4230.6, -1.7408, 1.05, 12.9, 13.5],
["DHK-75", "d", "Dhaka main road", "", "বায়তুল মোকাদ্দাস মসজিদ", "lattice", "small", 1277.9, 1901, 2.5578, 0.6, 11.3, 11.3],
["DHK-76", "d", "Dhaka main road", "", "বায়তুস সালাম মসজিদ", "cartoon", "small", 1706.3, 1743.1, 0.1055, 0.9, 9.5, 9.8],
["DHK-77", "d", "Dhaka main road", "", "বায়তুল জান্নাত মসজিদ", "golden", "small", 2484.4, 2675.6, -1.5266, 0.9, 9.6, 10.7],
["DHK-78", "d", "Dhaka main road", "", "আল-আকসা মসজিদ", "bismillah", "small", -5580.3, -5162.8, 2.6299, 0.45, 12.2, 12.5],
["DHK-79", "d", "Dhaka main road", "", "বায়তুল আমান মসজিদ", "green4", "small", -3733.9, -2964.1, -1.0711, 0.45, 11.2, 11.2],
["DHK-80", "d", "Dhaka main road", "", "তাকওয়া জামে মসজিদ", "cami", "medium", -3105.3, 1882.5, -0.8943, 0.5, 13.4, 15],
["DHK-81", "d", "Dhaka main road", "", "আবু বকর সিদ্দিক (রা.) মসজিদ", "lattice", "small", -5617.3, -7407.2, -2.779, 0.6, 11.3, 11.3],
["DHK-82", "d", "Dhaka main road", "", "মদিনাতুল উলুম মসজিদ", "cartoon", "small", 613.4, -2575.3, -2.0615, 0.9, 9.5, 9.8],
["DHK-83", "d", "Dhaka main road", "", "আল-আমিন মসজিদ", "takia", "small", -1302.1, 3744.8, 1.734, 0.6, 10.3, 10.7],
["DHK-84", "d", "Dhaka main road", "", "নূর-ই-মদিনা জামে মসজিদ", "green4", "medium", 1439.6, -4118.9, -2.0757, 0.55, 13.4, 13.4],
["DHK-85", "d", "Dhaka main road", "", "কুবা মসজিদ", "cami", "small", -4193.6, 813.4, 2.3209, 0.4, 11, 12.3],
["DHK-86", "d", "Dhaka main road", "", "বায়তুন নূর জামে মসজিদ", "green4", "landmark", -266.5, 1073.9, 3.0936, 0.85, 19.4, 19.4],
["DHK-87", "d", "Dhaka main road", "", "আল-হেরা মসজিদ", "lattice", "small", -3881, 3591.5, -3.0782, 0.6, 11.3, 11.3],
["DHK-88", "d", "Dhaka main road", "", "আল-ফারুক মসজিদ", "cartoon", "small", -2984.9, 3604.5, -3.0643, 0.9, 9.5, 9.8],
["DHK-89", "d", "Dhaka main road", "", "ইসলামিয়া মসজিদ", "bismillah", "small", -1036.1, -3824.3, 1.4177, 0.45, 12.2, 12.5],
["DHK-90", "d", "Dhaka main road", "", "নূরানী জামে মসজিদ", "cami", "medium", 435.8, 1009.6, -1.6525, 0.5, 13.4, 15],
["DHK-91", "d", "Dhaka main road", "", "আল-মদিনা মসজিদ", "lattice", "small", -2993.6, -1468.4, 2.0605, 0.6, 11.3, 11.3],
["DHK-92", "d", "Dhaka main road", "", "বায়তুল মামুর মসজিদ", "green4", "small", -7801.7, -5720.3, 2.7515, 0.45, 11.2, 11.2],
["DHK-93", "d", "Dhaka main road", "", "আল-নূর মসজিদ", "bismillah", "small", 2174.7, 4790.7, 2.2961, 0.45, 12.2, 12.5],
["DHK-94", "d", "Dhaka main road", "", "দারুস সালাম জামে মসজিদ", "cami", "medium", -1913.6, 3437.3, 2.5977, 0.5, 13.4, 15],
["DHK-95", "d", "Dhaka main road", "", "রহমানিয়া মসজিদ", "lattice", "small", -3159.6, -5456.4, -1.3116, 0.6, 11.3, 11.3],
["DHK-96", "d", "Dhaka main road", "", "হেদায়েত মসজিদ", "cartoon", "small", -1421.8, -4420.1, 1.426, 0.9, 9.5, 9.8],
["DHK-97", "d", "Dhaka main road", "", "বায়তুল ফালাহ মসজিদ", "bismillah", "small", -3164.3, -1785.4, 2.0605, 0.45, 12.2, 12.5],
["DHK-98", "d", "Dhaka main road", "", "বায়তুল হামদ মসজিদ", "orange", "small", -6790.1, -7314.8, 0.009, 0.8, 10.3, 10.7],
["DHK-99", "d", "Dhaka main road", "", "উমর ফারুক (রা.) মসজিদ", "green4", "small", -4147.3, -3867.7, -1.2201, 0.45, 11.2, 11.2],
["DHK-100", "d", "Dhaka main road", "", "বায়তুল মোকাদ্দাস জামে মসজিদ", "cami", "medium", 3874, 3160.2, -0.4681, 0.5, 13.4, 15],
["DHK-101", "d", "Dhaka main road", "", "বায়তুস সালাম মসজিদ", "golden", "small", 3473.8, -3278.9, -0.6469, 0.9, 9.6, 10.7],
["DHK-102", "d", "Dhaka main road", "", "বায়তুল জান্নাত মসজিদ", "bismillah", "small", -3254.4, -2833.9, -3.0891, 0.45, 12.2, 12.5],
["DHK-103", "d", "Dhaka main road", "", "আল-আকসা মসজিদ", "orange", "small", -6389.2, -5591.8, -0.117, 0.8, 10.3, 10.7],
["DHK-104", "d", "Dhaka main road", "", "বায়তুল আমান জামে মসজিদ", "lattice", "medium", -4914.7, -285.9, -1.3583, 0.72, 13.4, 13.4],
["DHK-105", "d", "Dhaka main road", "", "তাকওয়া মসজিদ", "cami", "small", -5500, 3657.8, 0.0782, 0.4, 11, 12.3],
["DHK-106", "d", "Dhaka main road", "", "আবু বকর সিদ্দিক (রা.) মসজিদ", "cartoon", "small", 3313.2, 2954.2, 2.6474, 0.9, 9.5, 9.8],
["DHK-107", "d", "Dhaka main road", "", "মদিনাতুল উলুম মসজিদ", "bismillah", "small", -6664, -4112.4, 1.7215, 0.45, 12.2, 12.5],
["DHK-108", "d", "Dhaka main road", "", "আল-আমিন মসজিদ", "lattice", "small", -8519, -6096.3, 2.431, 0.6, 11.3, 11.3],
["DHK-109", "d", "Dhaka main road", "", "নূর-ই-মদিনা মসজিদ", "cami", "small", -7018.4, -5632.2, 0.0753, 0.4, 11, 12.3],
["DHK-110", "d", "Dhaka main road", "", "কুবা জামে মসজিদ", "green4", "medium", -769.2, -695.1, 2.4421, 0.55, 13.4, 13.4],
["DHK-111", "d", "Dhaka main road", "", "বায়তুন নূর জামে মসজিদ", "green4", "landmark", 6979.3, -951.8, -0.7567, 0.85, 19.4, 19.4],
["DHK-112", "d", "Dhaka main road", "", "আল-হেরা মসজিদ", "green4", "small", -1462.8, -3858.1, -1.8169, 0.45, 11.2, 11.2],
["DHK-113", "d", "Dhaka main road", "", "আল-ফারুক মসজিদ", "cartoon", "small", -2464.4, 2118.1, -0.8378, 0.9, 9.5, 9.8],
["DHK-114", "d", "Dhaka main road", "", "ইসলামিয়া জামে মসজিদ", "cami", "medium", 1561.8, 713.2, -1.5246, 0.5, 13.4, 15],
["DHK-115", "d", "Dhaka main road", "", "নূরানী মসজিদ", "takia", "small", 6334.4, 1643.5, 0.1456, 0.6, 10.3, 10.7],
["DHK-116", "d", "Dhaka main road", "", "আল-মদিনা মসজিদ", "green4", "small", 1336.9, 5509.2, 2.1457, 0.45, 11.2, 11.2],
["DHK-117", "d", "Dhaka main road", "", "বায়তুল মামুর মসজিদ", "bismillah", "small", -929.1, 4974.1, 1.8124, 0.45, 12.2, 12.5],
["DHK-118", "d", "Dhaka main road", "", "আল-নূর মসজিদ", "lattice", "small", 3091.4, 2736, -0.45, 0.6, 11.3, 11.3],
["DHK-119", "d", "Dhaka main road", "", "দারুস সালাম মসজিদ", "lattice", "small", -1454.8, -2062.7, 0.413, 0.6, 11.3, 11.3],
["DHK-120", "d", "Dhaka main road", "", "রহমানিয়া জামে মসজিদ", "green4", "medium", 1856, 3238.1, -1.1178, 0.55, 13.4, 13.4],
["DHK-121", "d", "Dhaka main road", "", "হেদায়েত মসজিদ", "orange", "small", -3239.4, -7755, 2.4087, 0.8, 10.3, 10.7],
["DHK-122", "d", "Dhaka main road", "", "বায়তুল ফালাহ মসজিদ", "cartoon", "small", -1283.8, -5355.1, 1.4207, 0.9, 9.5, 9.8],
["DHK-123", "d", "Dhaka main road", "", "বায়তুল হামদ মসজিদ", "lattice", "small", -7154.3, -4765.1, -0.8058, 0.6, 11.3, 11.3],
["DHK-124", "d", "Dhaka main road", "", "উমর ফারুক (রা.) জামে মসজিদ", "green4", "medium", -1317.2, 3270.7, 1.2931, 0.55, 13.4, 13.4],
["DHK-125", "d", "Dhaka main road", "", "বায়তুল মোকাদ্দাস মসজিদ", "cami", "small", -2060.2, -4682.5, -1.4796, 0.4, 11, 12.3],
["DHK-126", "d", "Dhaka main road", "", "বায়তুস সালাম মসজিদ", "cartoon", "small", -725.6, 5618.1, -1.3648, 0.9, 9.5, 9.8],
["DHK-127", "d", "Dhaka main road", "", "বায়তুল জান্নাত মসজিদ", "lattice", "small", -4241.5, -9746.6, -3.0295, 0.6, 11.3, 11.3],
["DHK-128", "d", "Dhaka main road", "", "আল-আকসা মসজিদ", "green4", "small", -2362.6, 3446.2, -2.5383, 0.45, 11.2, 11.2],
["DHK-129", "d", "Dhaka main road", "", "বায়তুল আমান মসজিদ", "cami", "small", -8837, 3951.1, -2.9002, 0.4, 11, 12.3],
["DHK-130", "d", "Dhaka main road", "", "তাকওয়া জামে মসজিদ", "golden", "medium", -3694.8, -3550.3, 0.0814, 1.15, 11.8, 13.2],
["DHK-131", "d", "Dhaka main road", "", "আবু বকর সিদ্দিক (রা.) মসজিদ", "bismillah", "small", 1446.8, -1671.7, -0.6812, 0.45, 12.2, 12.5],
["DHK-132", "d", "Dhaka main road", "", "মদিনাতুল উলুম মসজিদ", "lattice", "small", 7667.3, 230.3, 1.9548, 0.6, 11.3, 11.3],
["DHK-133", "d", "Dhaka main road", "", "আল-আমিন মসজিদ", "cami", "small", -6709.6, -4472.1, -1.1627, 0.4, 11, 12.3],
["DHK-134", "d", "Dhaka main road", "", "নূর-ই-মদিনা জামে মসজিদ", "orange", "medium", 2135.4, 2983.1, 2.6224, 1.05, 12.9, 13.5],
["DHK-135", "d", "Dhaka main road", "", "কুবা মসজিদ", "bismillah", "small", 6746.7, 1656.2, -3.0789, 0.45, 12.2, 12.5],
["DHK-136", "d", "Dhaka main road", "", "বায়তুন নূর জামে মসজিদ", "green4", "landmark", -1049.8, -6482.9, -1.7124, 0.85, 19.4, 19.4],
["DHK-137", "d", "Dhaka main road", "", "আল-হেরা মসজিদ", "cami", "small", -7154.3, 3804.7, -0.0147, 0.4, 11, 12.3],
["DHK-138", "d", "Dhaka main road", "", "আল-ফারুক মসজিদ", "golden", "small", -7513.4, 3795.7, -0.0502, 0.9, 9.6, 10.7],
["DHK-139", "d", "Dhaka main road", "", "ইসলামিয়া মসজিদ", "cartoon", "small", 7318.3, 1540.4, 0.1437, 0.9, 9.5, 9.8],
["DHK-140", "d", "Dhaka main road", "", "নূরানী জামে মসজিদ", "lattice", "medium", -7166.1, -6748.6, 1.4326, 0.72, 13.4, 13.4],
["DHK-141", "d", "Dhaka main road", "", "আল-মদিনা মসজিদ", "cami", "small", -6811.8, -7739, 1.7234, 0.4, 11, 12.3],
["DHK-142", "d", "Dhaka main road", "", "বায়তুল মামুর মসজিদ", "green4", "small", -2922.8, -4310.3, 1.8369, 0.45, 11.2, 11.2],
["DHK-143", "d", "Dhaka main road", "", "আল-নূর মসজিদ", "bismillah", "small", 7554, -64.3, 1.918, 0.45, 12.2, 12.5],
["DHK-144", "d", "Dhaka main road", "", "দারুস সালাম জামে মসজিদ", "cami", "medium", 2571.4, 3251.8, -1.3077, 0.5, 13.4, 15],
["DHK-145", "d", "Dhaka main road", "", "রহমানিয়া মসজিদ", "cartoon", "small", 2458.1, 4249.8, 0.9367, 0.9, 9.5, 9.8],
["DHK-146", "d", "Dhaka main road", "", "হেদায়েত মসজিদ", "lattice", "small", -5048.2, 3664, -3.0634, 0.6, 11.3, 11.3],
["DHK-147", "d", "Dhaka main road", "", "বায়তুল ফালাহ মসজিদ", "green4", "small", -2959.1, -7525.1, 2.5658, 0.45, 11.2, 11.2],
["DHK-148", "d", "Dhaka main road", "", "বায়তুল হামদ মসজিদ", "cami", "small", 5105.9, 1882.9, -2.8341, 0.4, 11, 12.3],
["DHK-149", "d", "Dhaka main road", "", "উমর ফারুক (রা.) মসজিদ", "cartoon", "small", -5798.9, -6264.1, 1.6152, 0.9, 9.5, 9.8],
["DHK-150", "d", "Dhaka main road", "", "বায়তুল মোকাদ্দাস জামে মসজিদ", "lattice", "medium", 1866.5, 226.3, -1.5312, 0.72, 13.4, 13.4],
["DHK-151", "d", "Dhaka main road", "", "বায়তুস সালাম মসজিদ", "bismillah", "small", -6126.9, 3727.7, 0.1122, 0.45, 12.2, 12.5],
["DHK-152", "d", "Dhaka main road", "", "বায়তুল জান্নাত মসজিদ", "cami", "small", -1020, -7046.3, 1.3369, 0.4, 11, 12.3],
["DHK-153", "d", "Dhaka main road", "", "আল-আকসা মসজিদ", "cartoon", "small", -1548.5, -1150, 1.8585, 0.9, 9.5, 9.8],
["DHK-154", "d", "Dhaka main road", "", "বায়তুল আমান জামে মসজিদ", "green4", "medium", 842.3, 2553.5, 1.9391, 0.55, 13.4, 13.4],
["DHK-155", "d", "Dhaka main road", "", "তাকওয়া মসজিদ", "bismillah", "small", 3105.8, 2387, -0.2265, 0.45, 12.2, 12.5],
["DHK-156", "d", "Dhaka main road", "", "আবু বকর সিদ্দিক (রা.) মসজিদ", "lattice", "small", -7032.4, -9945.9, 1.0632, 0.6, 11.3, 11.3],
["DHK-157", "d", "Dhaka main road", "", "মদিনাতুল উলুম মসজিদ", "cami", "small", -1068.2, -3195.9, -1.8044, 0.4, 11, 12.3],
["DHK-158", "d", "Dhaka main road", "", "আল-আমিন মসজিদ", "green4", "small", -529.8, 6312.2, 0.734, 0.45, 11.2, 11.2],
["DHK-159", "d", "Dhaka main road", "", "নূর-ই-মদিনা মসজিদ", "cartoon", "small", -2585, -82, -1.3145, 0.9, 9.5, 9.8],
["DHK-160", "d", "Dhaka main road", "", "কুবা জামে মসজিদ", "lattice", "medium", -5043.7, -5076.5, -0.6074, 0.72, 13.4, 13.4],
["DHK-161", "d", "Dhaka main road", "", "বায়তুন নূর জামে মসজিদ", "green4", "landmark", -8317, -13689.8, -0.6808, 0.85, 19.4, 19.4],
["DHK-162", "d", "Dhaka main road", "", "আল-হেরা মসজিদ", "cami", "small", 2750.1, 2405.3, -3.0493, 0.4, 11, 12.3],
["DHK-163", "d", "Dhaka main road", "", "আল-ফারুক মসজিদ", "cartoon", "small", 1578, -4550.1, -1.7129, 0.9, 9.5, 9.8],
["DHK-164", "d", "Dhaka main road", "", "ইসলামিয়া জামে মসজিদ", "orange", "medium", -4917.9, -7971.4, 0.6046, 1.05, 12.9, 13.5],
["DHK-165", "d", "Dhaka main road", "", "নূরানী মসজিদ", "bismillah", "small", -2389.2, -7268.6, 2.4248, 0.45, 12.2, 12.5],
["DHK-166", "d", "Dhaka main road", "", "আল-মদিনা মসজিদ", "bismillah", "small", 835.6, 1504.9, 2.0078, 0.45, 12.2, 12.5],
["DHK-167", "d", "Dhaka main road", "", "বায়তুল মামুর মসজিদ", "lattice", "small", -8096.1, 3808.6, -3.0296, 0.6, 11.3, 11.3],
["DHK-168", "d", "Dhaka main road", "", "আল-নূর মসজিদ", "green4", "small", 5180.6, -1851.7, 2.9132, 0.45, 11.2, 11.2],
["DHK-169", "d", "Dhaka main road", "", "দারুস সালাম মসজিদ", "cami", "small", -1156.9, -5816.1, -1.7234, 0.4, 11, 12.3],
["DHK-170", "d", "Dhaka main road", "", "রহমানিয়া জামে মসজিদ", "orange", "medium", 1566.8, 2061.1, 2.4974, 1.05, 12.9, 13.5],
["DHK-171", "d", "Dhaka main road", "", "হেদায়েত মসজিদ", "cartoon", "small", -7088.1, -9202, 1.2736, 0.9, 9.5, 9.8],
["DHK-172", "d", "Dhaka main road", "", "বায়তুল ফালাহ মসজিদ", "green4", "small", -7189.9, -11288.8, 1.6177, 0.45, 11.2, 11.2],
["DHK-173", "d", "Dhaka main road", "", "বায়তুল হামদ মসজিদ", "bismillah", "small", -10315.2, -6422.3, 2.9202, 0.45, 12.2, 12.5],
["DHK-174", "d", "Dhaka main road", "", "উমর ফারুক (রা.) জামে মসজিদ", "cami", "medium", 1054.2, -1038.7, 0.9259, 0.5, 13.4, 15],
["DHK-175", "d", "Dhaka main road", "", "বায়তুল মোকাদ্দাস মসজিদ", "lattice", "small", -7117.6, -8449.1, -1.4615, 0.6, 11.3, 11.3],
["DHK-176", "d", "Dhaka main road", "", "বায়তুস সালাম মসজিদ", "golden", "small", -6356.5, -6981, -1.0196, 0.9, 9.6, 10.7],
["KAP-01", "k", "Bangla Colony", "বাংলা কলোনী", "বাংলা কলোনী জামে মসজিদ", "orange", "small", 1428, 1469, 1.734, 0.85, 10.7, 11.1],
["KAP-02", "k", "Brick Field", "ব্রিকফিল্ড", "ব্রিকফিল্ড মসজিদ", "cartoon", "small", 2100, 1636, 1.5125, 0.95, 9.8, 10.1],
["KAP-03", "k", "Notun Bazar", "নতুন বাজার", "নতুন বাজার জামে মসজিদ", "lattice", "medium", -899.4, -416, -0.4573, 0.72, 13.9, 13.9],
["KAP-04", "k", "Fulbagan", "ফুলবাগান", "ফুলবাগান জামে মসজিদ", "golden", "small", 1255, 1094, 0.9116, 0.95, 9.9, 11.1],
["KAP-05", "k", "Shilpo Elaka", "শিল্প এলাকা", "শিল্প এলাকা জামে মসজিদ", "bismillah", "small", -521, -1008, 0.9796, 0.45, 12.2, 12.5]
];
const INST=[];
const dbg={log:[]};

/* ---------- small helpers ---------- */
const cc={},col=h=>cc[h]||(cc[h]=(()=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]})());
let rs=20261207;const rn=()=>{rs=(rs*48271)%2147483647;return rs/2147483647};
function mk(){return{P:[],C:[],N:[]}}
function tri(m,a,b,c,k,n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 if(n&&nx*n[0]+ny*n[1]+nz*n[2]<0){const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz}const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 m.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++){m.C.push(k[0],k[1],k[2]);m.N.push(nx,ny,nz)}}
function quad(m,a,b,c,d,k,n){tri(m,a,b,c,k,n);tri(m,a,c,d,k,n)}
function box(m,cx,y0,cz,sx,sy,sz,hex,top){const k=col(hex),kt=top?col(top):k,x0=cx-sx/2,x1=cx+sx/2,y1=y0+sy,z0=cz-sz/2,z1=cz+sz/2;
 quad(m,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],kt,[0,1,0]);
 quad(m,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],k,[0,0,1]);quad(m,[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],k,[0,0,-1]);
 quad(m,[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],k,[1,0,0]);quad(m,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],k,[-1,0,0])}
function pyr(m,cx,y0,cz,s,h,hex){const k=col(hex),a=[cx-s/2,y0,cz-s/2],b=[cx+s/2,y0,cz-s/2],c=[cx+s/2,y0,cz+s/2],d=[cx-s/2,y0,cz+s/2],t=[cx,y0+h,cz];
 tri(m,a,b,t,k,[0,.4,-1]);tri(m,b,c,t,k,[1,.4,0]);tri(m,c,d,t,k,[0,.4,1]);tri(m,d,a,t,k,[-1,.4,0])}
const IG=new THREE.IcosahedronGeometry(1,1);
function ball(m,cx,cy,cz,rx,ry,rz,hex){const k=col(hex),p=IG.attributes.position;for(let i=0;i<p.count;i+=3){const v=[];for(let j=0;j<3;j++)v.push([cx+p.getX(i+j)*rx,cy+p.getY(i+j)*ry,cz+p.getZ(i+j)*rz]);
 const mx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,my=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,mz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;tri(m,v[0],v[1],v[2],k,[mx,my,mz])}}
function cone(m,cx,y0,cz,r,h,hex,n){const k=col(hex);n=n||8;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;tri(m,[cx+Math.cos(a0)*r,y0,cz+Math.sin(a0)*r],[cx+Math.cos(a1)*r,y0,cz+Math.sin(a1)*r],[cx,y0+h,cz],k,[Math.cos((a0+a1)/2),.5,Math.sin((a0+a1)/2)])}}
function cyl(m,cx,y0,cz,r,h,hex,n,top){const k=col(hex),kt=top?col(top):k;n=n||10;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,am=(a0+a1)/2,A=[cx+Math.cos(a0)*r,0,cz+Math.sin(a0)*r],B=[cx+Math.cos(a1)*r,0,cz+Math.sin(a1)*r];
 quad(m,[A[0],y0,A[2]],[B[0],y0,B[2]],[B[0],y0+h,B[2]],[A[0],y0+h,A[2]],k,[Math.cos(am),0,Math.sin(am)]);tri(m,[cx,y0+h,cz],[A[0],y0+h,A[2]],[B[0],y0+h,B[2]],kt,[0,1,0])}}
function tree(m,x,z,kind,sc_){if(window.KMODE)return;const s=sc_||1;
 if(kind===1){const h=(6.5+rn()*2.5)*s;box(m,x,0,z,.28*s,h,.28*s,'#7a6a52');for(let i=0;i<7;i++){const a=i/7*6.2832+rn()*.4,L=3.2*s,dx=Math.cos(a),dz=Math.sin(a),k=col(i%2?'#2f7d32':'#3a8f3c'),b=[x,h,z],t=[x+dx*L,h-1.1*s,z+dz*L],w=.55*s,p1=[x+dx*L*.5-dz*w,h+.35*s,z+dz*L*.5+dx*w],p2=[x+dx*L*.5+dz*w,h+.35*s,z+dz*L*.5-dx*w];
   tri(m,b,p1,t,k,[0,1,0]);tri(m,b,p1,t,k,[0,-1,0]);tri(m,b,p2,t,k,[0,1,0]);tri(m,b,p2,t,k,[0,-1,0])}}
 else{const h=(2.4+rn()*1.2)*s;box(m,x,0,z,.4*s,h,.4*s,'#6b5a45');const r=(2+rn()*.9)*s;ball(m,x,h+r*.6,z,r,r*.8,r,rn()<.5?'#3f8a3a':'#4a9a42');ball(m,x+r*.5,h+r*.3,z-r*.3,r*.7,r*.6,r*.7,'#357a33')}}
function geo(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(m.C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.N,3));g.computeBoundingSphere();return g}
const LM=new THREE.MeshLambertMaterial({vertexColors:true}),BM=new THREE.MeshBasicMaterial({vertexColors:true});
const xbb=(cx,cz,th,hw,hd)=>{const c=Math.cos(th),s=Math.sin(th),pts=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([a,b])=>[cx+a*c+b*s,cz-a*s+b*c]),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);XBB.push({p:pts.flat(),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),mos:1})};
const wpt=(s,lx,lz)=>[s.x+lx*Math.cos(s.th)+lz*Math.sin(s.th),s.z-lx*Math.sin(s.th)+lz*Math.cos(s.th)];
function reserve(s,hw,hd,m){const co=Math.cos(s.th),si=Math.sin(s.th);for(let a=-hw-m;a<=hw+m;a+=1.5)for(let b=-hd-m;b<=hd+m;b+=1.5){const wx=s.x+a*co+b*si,wz=s.z-a*si+b*co;OCC.add(Math.floor(wx/3)+','+Math.floor(wz/3))}}

/* ---------- courtyard, wall, gate, trees, lamps, sign (one merged mesh per mosque) ---------- */
function furniture(s){
 const g=new THREE.Group(),F=mk(),L=mk(),WH=s.cat==='small'?1.5:1.8,T=.4,WW=s.hw-.5,WD=s.hd-.5,gap=s.cat==='landmark'?6.5:s.cat==='medium'?5.5:4.6;
 const wall='#e9e2cf',cap='#bfb69f',pil='#f4f1e8';
 // paved courtyard
 quad(F,[-WW,.06,-WD],[WW,.06,-WD],[WW,.06,WD],[-WW,.06,WD],col('#cdc6b4'),[0,1,0]);
 // lawn strips along left/right inside the wall
 const gw=1.3;for(const sx of [-1,1])quad(F,[sx*(WW-.2),.075,-WD+.8],[sx*(WW-.2-gw),.075,-WD+.8],[sx*(WW-.2-gw),.075,WD-3],[sx*(WW-.2),.075,WD-3],col('#5e9b49'),[0,1,0]);
 // walls
 box(F,0,0,-WD,2*WW+T,WH,T,wall,cap);
 box(F,-WW,0,0,T,WH,2*WD,wall,cap);box(F,WW,0,0,T,WH,2*WD,wall,cap);
 const fl=(WW-gap/2);box(F,-(gap/2+fl/2),0,WD,fl,WH,T,wall,cap);box(F,(gap/2+fl/2),0,WD,fl,WH,T,wall,cap);
 // corner pillars
 for(const sx of [-1,1])for(const sz of [-1,1]){box(F,sx*WW,0,sz*WD,.7,WH+.5,.7,pil);box(F,sx*WW,WH+.5,sz*WD,.9,.14,.9,cap)}
 // gate
 for(const sx of [-1,1]){const gx=sx*(gap/2+.35);box(F,gx,0,WD,.9,2.7,.9,pil);box(F,gx,2.7,WD,1.15,.18,1.15,cap);pyr(F,gx,2.88,WD,.8,.7,'#d8cfae');box(L,gx,3.2,WD,.2,.2,.2,'#fff3b0')}
 box(F,0,2.35,WD,gap+.4,.55,.55,pil,cap);
 // trees: two back corners inside
 const K=rn()<.5;tree(F,-(WW-1.4),-(WD-1.4),K?1:0,1);tree(F,WW-1.4,-(WD-1.4),K?0:1,1);
 if(s.cat!=='small'){tree(F,-(WW-1.4),0,1,1.1);tree(F,WW-1.4,0,1,1.1)}
 // lamps just inside the gate
 for(const sx of [-1,1]){const lx=sx*(gap/2+1.6);box(F,lx,0,WD-1.2,.12,3.3,.12,'#3a3a3a');box(L,lx,3.3,WD-1.2,.34,.28,.34,'#fff0a8')}
 const fm=new THREE.Mesh(geo(F),LM);fm.frustumCulled=true;g.add(fm);
 const lm=new THREE.Mesh(geo(L),BM);g.add(lm);
 // name board over the gate
 let sg=null;if(typeof kSign==='function'){const txt=s.label||(s.bn+(s.cat==='small'?' মসজিদ':' জামে মসজিদ'));sg=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(gap+1.2,5.4),.62),kSign(1024,160,'#0b5d3b',[[txt,txt.length>20?66:84]]));sg.position.set(0,2.36,WD+.3);g.add(sg)}
 // colliders (walls + body)
 const W=MD[s.model].W*s.s,D=MD[s.model].D*s.s,seg=(lx,lz,hw,hd)=>{const p=wpt(s,lx,lz);xbb(p[0],p[1],s.th,hw,hd)};
 seg(0,-WD,WW+.2,.25);seg(-WW,0,.25,WD);seg(WW,0,.25,WD);seg(-(gap/2+fl/2),WD,fl/2,.25);seg(gap/2+fl/2,WD,fl/2,.25);
 seg(0,0,W*.44,D*.44);
 return g}

/* ---------- GLB loading (on demand), shared across all copies ---------- */
const GL=new THREE.GLTFLoader(),LD={};
function lam(m){if(m.userData.__l)return m.userData.__l;const o=new THREE.MeshLambertMaterial({map:m.map||null,color:m.color?m.color.clone():0xffffff,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest||0,vertexColors:!!m.vertexColors});
 if(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0){o.emissive=m.emissive.clone();o.emissiveMap=m.emissiveMap||null}m.userData.__l=o;return o}
function prep(root){root.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(lam):lam(o.material);o.castShadow=false;o.receiveShadow=false}})}
function load1(key,lod,cb){GL.load(`models/mosque-${key}-v1${lod?'-lod':''}.glb`,g=>{prep(g.scene);if(key==='takia')g.scene.traverse(o=>{if(o.isMesh){const m=o.material;m.emissive.set(0xdddddd);m.emissiveMap=m.map;m.color.set(0x222222);m.needsUpdate=true}});cb(g.scene)},undefined,e=>{dbg.log.push('load fail '+key+(lod?' lod':''));cb(null)})}
function ensure(key){const e=LD[key]||(LD[key]={st:0});if(e.st)return;e.st=1;let n=0;const fin=()=>{if(++n<2)return;e.st=(e.l0&&e.l1)?2:3;if(e.st===2)INST.forEach(i=>{if(i.s.model===key)attach(i,e)})};
 load1(key,false,o=>{e.l0=o;fin()});load1(key,true,o=>{e.l1=o;fin()})}
function attach(i,e){if(i.m0)return;i.m0=e.l0.clone(true);i.m1=e.l1.clone(true);for(const m of [i.m0,i.m1]){m.scale.setScalar(i.s.s);m.position.y=i.s.dy||0;i.g.add(m)}
 i.g.updateMatrixWorld(true);i.g.traverse(o=>{o.matrixAutoUpdate=false});i.lod=-1}

/* ---------- instances ---------- */
function addSite(s){const g=new THREE.Group();g.position.set(s.x,0,s.z);g.rotation.y=s.th;sc.add(g);
 let fg=null;if(!s.bare){fg=furniture(s);g.add(fg)}
 const i={s,g,fg,m0:null,m1:null,lod:-1};INST.push(i);
 // collider for the body of bare sites (Jetighat has no wall)
 if(s.bare){const W=MD[s.model].W*s.s,D=MD[s.model].D*s.s;xbb(s.x,s.z,s.th,W*.46,D*.46)}
 if(!KM&&!s.bare)reserve(s,s.hw,s.hd,3);
 return i}
const R=KM?{l0:240,l1:2300,f:520,ld:2900}:{l0:150,l1:620,f:330,ld:950};
function tick(){const px=S.x,pz=S.z;for(const i of INST){const s=i.s,d=Math.hypot(px-s.x,pz-s.z),k=s.cat==='landmark'||s.cat==='ic'?1.7:1;
  if(i.fg)i.fg.visible=d<R.f*k;
  if(d<R.ld*k&&!i.m0)ensure(s.model);
  if(!i.m0)continue;const l=d<R.l0*k?0:d<R.l1*k?1:2;if(l!==i.lod){i.lod=l;i.m0.visible=l===0;i.m1.visible=l===1}}
 if(PARK)parkTick(px,pz)}

/* ---------- Hatirjheel Islamic Center park (Dhaka only) ---------- */
let PARK=null;
function park(){
 const O={x:300,z:-3200};const g=new THREE.Group();g.position.set(O.x,0,O.z);sc.add(g);
 const R0=205;// reserved radius: no procedural buildings inside
 if(window.BPEXC)window.BPEXC.push([O.x-R0,O.x+R0,O.z-R0,O.z+R0]);
 for(let a=-R0;a<=R0;a+=2)for(let b=-R0;b<=R0;b+=2)if(a*a+b*b<=R0*R0)OCC.add(Math.floor((O.x+a)/3)+','+Math.floor((O.z+b)/3));
 // lawn
 const lawn=new THREE.Mesh(new THREE.CircleGeometry(190,48),new THREE.MeshLambertMaterial({color:0x5f9a4a}));lawn.rotation.x=-Math.PI/2;lawn.position.y=.02;g.add(lawn);
 // lake outline (star-shaped around its centre)
 const LC={x:0,z:-8},NP=44,pts=[];for(let i=0;i<NP;i++){const a=i/NP*6.2832,w=1+.08*Math.sin(3*a+1)+.045*Math.sin(5*a+.4)+.03*Math.sin(7*a);pts.push([LC.x+Math.cos(a)*118*w,LC.z+Math.sin(a)*60*w])}
 const off=(d)=>pts.map(p=>{const dx=p[0]-LC.x,dz=p[1]-LC.z,l=Math.hypot(dx,dz);return[p[0]+dx/l*d,p[1]+dz/l*d]});
 const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1])));const wg=new THREE.ShapeGeometry(sh);
 const water=new THREE.Mesh(wg,new THREE.MeshLambertMaterial({color:0x2e8aa0,transparent:true,opacity:.93}));water.rotation.x=-Math.PI/2;water.position.y=.08;g.add(water);
 const sp=document.createElement('canvas');sp.width=sp.height=128;{const c=sp.getContext('2d');c.clearRect(0,0,128,128);for(let i=0;i<46;i++){c.fillStyle='rgba(255,255,255,'+(.25+Math.random()*.5)+')';c.fillRect(Math.random()*120,Math.random()*128,2+Math.random()*9,1.4)}}
 const st=new THREE.CanvasTexture(sp);st.wrapS=st.wrapT=THREE.RepeatWrapping;st.repeat.set(1/36,1/36);
 const shim=new THREE.Mesh(wg,new THREE.MeshBasicMaterial({map:st,transparent:true,opacity:.55,depthWrite:false}));shim.rotation.x=-Math.PI/2;shim.position.y=.1;g.add(shim);
 // shore + promenade rings
 const F=mk(),Lm=mk(),inner=off(0),o1=off(3),o2=off(10);
 for(let i=0;i<NP;i++){const j=(i+1)%NP;quad(F,[inner[i][0],.09,inner[i][1]],[o1[i][0],.09,o1[i][1]],[o1[j][0],.09,o1[j][1]],[inner[j][0],.09,inner[j][1]],col('#e3ddd0'),[0,1,0]);
  quad(F,[o1[i][0],.07,o1[i][1]],[o2[i][0],.07,o2[i][1]],[o2[j][0],.07,o2[j][1]],[o1[j][0],.07,o1[j][1]],col('#b9b2a2'),[0,1,0])}
 // lamps + benches on the promenade
 const o3=off(11.5);for(let i=0;i<NP;i+=2){const p=o3[i];box(F,p[0],0,p[1],.12,3.4,.12,'#3b3b3b');box(Lm,p[0],3.4,p[1],.36,.3,.36,'#fff0a8')}
 for(let i=1;i<NP;i+=6){const p=off(6.5)[i],q=[p[0]-LC.x,p[1]-LC.z],a=Math.atan2(q[1],q[0]);box(F,p[0],.0,p[1],1.9,.45,.55,'#8a6a45')}
 // plaza from lake to Islamic Center + fountain + flower beds
 quad(F,[-46,.08,52],[46,.08,52],[46,.08,80],[-46,.08,80],col('#d8d1c0'),[0,1,0]);
 quad(F,[-8,.09,50],[8,.09,50],[8,.09,52],[-8,.09,52],col('#e8e2d4'),[0,1,0]);
 cyl(F,0,0,64,6.2,.7,'#d9d3c4',20,'#d9d3c4');cyl(F,0,.7,64,5.5,.05,'#4aa3bd',20,'#4aa3bd');cyl(F,0,.7,64,.5,3.2,'#e8e2d4',8);cone(F,0,3.7,64,1.4,1.4,'#cfe9f1',8);
 for(const sx of [-1,1]){box(F,sx*24,0,66,16,.35,3.2,'#6a4a3a','#c2347a');box(F,sx*24,0,60,16,.35,3.2,'#6a4a3a','#e8b92b');box(F,sx*24,0,72,16,.35,3.2,'#6a4a3a','#e2552b')}
 // lake-side pavilion (east shore)
 {const px=o2[0][0]+7,pz=o2[0][1];cyl(F,px,0,pz,6.5,.35,'#d8d1c0',16,'#d8d1c0');for(let i=0;i<8;i++){const a=i/8*6.2832;cyl(F,px+Math.cos(a)*5.2,.35,pz+Math.sin(a)*5.2,.28,3.2,'#f2eee2',8)}cone(F,px,3.6,pz,6.6,2.6,'#e9e2cf',16);cone(F,px,6.1,pz,.8,1.6,'#d9a62b',8);PARK_COL.push([O.x+px,O.z+pz,6.4])}
 // trees: outer ring, scattered lawn
 const T=mk();for(let i=0;i<NP;i+=1){const p=off(15)[i];if(i%2===0)tree(T,p[0],p[1],1,1.15);else tree(T,p[0],p[1],0,1.1)}
 for(let n=0;n<70;n++){const a=rn()*6.2832,r=30+rn()*150,x=Math.cos(a)*r,z=Math.sin(a)*r*.9;
  const dx=x-LC.x,dz=z-LC.z;if((dx*dx)/(132*132)+(dz*dz)/(74*74)<1)continue;if(Math.abs(x)<56&&z>44&&z<125)continue;tree(T,x,z,rn()<.35?1:0,.9+rn()*.5)}
 g.add(new THREE.Mesh(geo(F),LM));g.add(new THREE.Mesh(geo(T),LM));g.add(new THREE.Mesh(geo(Lm),BM));
 // name board (Bengali)
 if(typeof kSign==='function'){const b=new THREE.Mesh(new THREE.PlaneGeometry(9,1.5),kSign(1536,256,'#0b5d3b',[['ইসলামিক সেন্টার — হাতিরঝিল',120]]));b.position.set(0,2.6,50.6);g.add(b);const P2=mk();box(P2,-4.4,0,50.4,.25,2.6,.25,'#3b3b3b');box(P2,4.4,0,50.4,.25,2.6,.25,'#3b3b3b');g.add(new THREE.Mesh(geo(P2),LM))}
 // boats
 const boats=[];const bm=[0xd94a3a,0x2f6fbf,0xf2b632];for(let i=0;i<3;i++){const B=mk();box(B,0,0,0,1.3,.5,3.6,'#f4f1e8');box(B,0,.5,-.2,1.5,.12,2.2,'#'+bm[i].toString(16).padStart(6,'0'));box(B,0,.62,-.2,.1,1.4,.1,'#5a4a3a');const m=new THREE.Mesh(geo(B),LM);m.position.y=.12;g.add(m);boats.push(m)}
 // Islamic Center (front faces the lake = -Z, so rotate by PI)
 const ic={id:'DHK-IC',map:'d',area:'Hatirjheel (Islamic Center park)',bn:'হাতিরঝিল',label:'ইসলামিক সেন্টার',model:'icenter',cat:'ic',x:O.x,z:O.z+96,th:Math.PI,s:1,hw:MD.icenter.W/2+4,hd:MD.icenter.D/2+4,dy:.06,bare:1};
 const ii=addSite(ic);ii.g.position.y=0;
 // colliders: lake (polygon shrunk a little), fountain, pavilion
 {const q=off(-.4).map(p=>[O.x+p[0],O.z+p[1]]),xs=q.map(p=>p[0]),zs=q.map(p=>p[1]);XBB.push({p:q.flat(),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),mos:1})}
 xbb(O.x,O.z+64,0,6.4,6.4);
 PARK_COL.forEach(c=>xbb(c[0],c[1],0,5.5,5.5));
 PARK={g,boats,LC,O,ii};hgDirty()}
const PARK_COL=[];
function parkTick(px,pz){const d=Math.hypot(px-PARK.O.x,pz-PARK.O.z);PARK.g.visible=d<900;if(!PARK.g.visible)return}
function parkAnim(){if(!PARK||!PARK.g.visible)return;const t=performance.now()/1000;PARK.g.children.forEach(o=>{if(o.material&&o.material.map&&o.material.map.repeat&&o.material.opacity===.55){o.material.map.offset.set(t*.004,t*.0025)}});
 PARK.boats.forEach((b,i)=>{const a=t*(.05+i*.012)+i*2.1,rx=80-i*10,rz=34-i*5;b.position.x=PARK.LC.x+Math.cos(a)*rx;b.position.z=PARK.LC.z+Math.sin(a)*rz;b.rotation.y=Math.atan2(-Math.sin(a)*rx,Math.cos(a)*rz)})}

/* ---------- Kaptai: remove the old Jetighat mosque ---------- */
function jetighat(){let n=0;for(const o of sc.children.slice()){if(o.isGroup&&Math.abs(o.position.x+18)<.01&&Math.abs(o.position.z-48)<.01&&Math.abs(o.rotation.y-Math.PI)<.01&&o.children.length>20){sc.remove(o);n++}}
 let c=0;for(let k=XBB.length-1;k>=0;k--){const b=XBB[k];if(Math.abs(b.x0+29)<.6&&Math.abs(b.x1+7)<.6&&Math.abs(b.z0-38)<.6&&Math.abs(b.z1-58)<.6){XBB.splice(k,1);c++}}
 dbg.jetighat={groups:n,colliders:c};
 if(n===1)addSite({id:'KAP-00',map:'k',area:'Jetighat',bn:'জেটিঘাট',label:'জেটিঘাট বাইতুস সালাম জামে মসজিদ',model:'green4',cat:'medium',x:-18,z:48,th:Math.PI,s:.6,hw:12,hd:11,bare:1});
 hgDirty()}

/* ---------- start ---------- */
const want=SITES.filter(r=>r[1]===(KM?'k':'d')).map(r=>({id:r[0],map:r[1],area:r[2],bn:r[3],label:r[4],model:r[5],cat:r[6],x:r[7],z:r[8],th:r[9],s:r[10],hw:r[11],hd:r[12]}));
if(KM)jetighat();
for(const s of want){
 // Dhaka: only where the extended road pack is loaded (a road must run next to the plot)
 if(!KM){const q=nrt(s.x+Math.sin(s.th)*(s.hd+1),s.z+Math.cos(s.th)*(s.hd+1))[0];if(!(q<12)){dbg.log.push('skip '+s.id+' (no road: pack not loaded)');continue}}
 addSite(s)}
if(!KM)park();
hgDirty();
tick();setInterval(tick,300);setInterval(parkAnim,90);
window.BPMOS={inst:INST,dbg,
 list:()=>INST.map(i=>({id:i.s.id,map:i.s.map,area:i.s.area,model:i.s.model,cat:i.s.cat,x:+i.g.position.x.toFixed(1),y:+i.g.position.y.toFixed(2),z:+i.g.position.z.toFixed(1),rotY:+i.g.rotation.y.toFixed(4),scale:i.s.s})),
 goto:(id,dist)=>{const i=INST.find(v=>v.s.id===id);if(!i)return null;return i.s}};
})();
