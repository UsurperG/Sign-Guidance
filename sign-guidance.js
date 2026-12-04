// SPDX-License-Identifier: GPL-3.0-only
var SignGuidance = (function () {
    "use strict";
    var VERSION = "0.2.5";
    var DELTAS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    var SIGN_GROUPS = ["", "food", "drink", "toilet", "aid", "cash", "souvenir", "ride",
        "gentle", "thrill", "rollercoaster", "water", "transport", "exit", "information"];
    var SIGN_GROUP_LABELS = ["None", "Food", "Drinks", "Toilets", "First Aid", "Cash Machines", "Souvenirs",
        "All Rides", "Gentle Rides", "Thrill Rides", "Roller Coasters", "Water Rides", "Transport Rides", "Park Exit", "Information Kiosk"];
    var SIGN_GROUP_ICONS = ["closed", null, null, null, null, null, null, "ride",
        "rides_gentle", "rides_thrill", "rides_rollercoasters", "rides_water", "rides_transport", "park", null];
    var SIGN_GROUP_HELP = ["No destination.", "Helps hungry guests find food.", "Helps thirsty guests find drinks.",
        "Helps guests find a toilet.", "Helps sick guests find first aid.", "Helps guests with little cash find an ATM.",
        "Helps guests find items they do not own.", "Helps guests find rides they may enjoy.",
        "Helps guests find gentle rides.", "Helps guests find thrill rides.", "Helps guests find roller coasters.",
        "Helps guests find water rides.", "Helps guests find transport rides.", "Helps tired or unhappy guests find an exit.",
        "Helps guests find a map or a needed umbrella."];
    var GUIDANCE_OPTIONS = [
        { key: "facilityFreeChance", label: "Facilities: no destination", value: 50, min: 0, max: 100,
            help: "Food, drinks, toilets and first aid for guests with no destination." },
        { key: "facilityBusyChance", label: "Facilities: has destination", value: 20, min: 0, max: 100,
            help: "Chance to change a guest's destination for a need." },
        { key: "rideFreeChance", label: "Rides: no destination (path)", value: 100, min: 0, max: 100,
            help: "Chance to follow a path sign to a suitable ride." },
        { key: "rideBusyChance", label: "Rides: has destination", value: 20, min: 0, max: 100,
            help: "Chance to change a guest's destination to a suitable ride." },
        { key: "otherChance", label: "Shops / exits: path signs", value: 100, min: 0, max: 100,
            help: "Chance to follow path signs to other shops or an exit." },
        { key: "areaChance", label: "Rides / shops / exits: area signs", value: 50, min: 0, max: 100,
            help: "Chance to follow nearby wall or large signs. Needs use the facility settings." },
        { key: "walkLimit", label: "Walking distance", value: 7, min: 1, max: 32,
            help: "How many tiles guests follow each new sign trip." }
    ];

    // Embed front-facing shop sprites without changing the park's object selection.
    var SIGN_GROUP_BUILDINGS = {
        food: "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000005410dbdb5400000000000000000000000000000000000000000053dadadbdbdc712a72df0d00000000000000000000000000000000d9dadadadbdddbdcde732de1e1e000000000000000000000000000d9dadadadbdbdcdfdddd722c151515151554000000000000000000d9d9da0edcdbdbdddedededee115151515155b194954000000000000d9dadadbdbdddddddddee1151515151515154c18d8000000000000000054dbdbdcdcdcdddddedfe0e115151515154b190c00000000000000000ddbdd11dddcdddddddfe0e11515155b61196135153634000000000000dadc12dddddd12dededfe0e1e15761531b351515153634000000000000dc1112dddddd12dd12de4b19198e322115151515153500000000000054dcddddde1212dd4a6161d7d61938151515151515370000000000000018dc11dd4c19191962202ddb3538151515151537d723b2b2000000005319191a6119191b4c21e12ddbe5e1151515e13756d9d72223d90000001818181819dadc9915dfdc20db361515e11c0ddbe3320f22193400000000d822d7d90d555555dbdbdbdb35e54f0f0e0ddadbdc0d223034ad00000022d7220ddad90d0ddbda0f0f10dc11100e0d0e0e0dda2fab27ac140000d8d622d90d0d0c0ddb0fdcdc14a515dadcdb27dbd9dede40153431540000d7d7162e6a0d0d0dda141514ddddd9dbdb32211515382930242400000022d72223220bda0d0d151410dc0d0ddbdd323915381a2323d800000000006ad6d7d72322d8d8dadcdcdbdadbdc1329383223231b0000000000000054dad916d7d716232322d72212db14342631232bdd00000000000000000000d9d9d9d9d722d7d7d6d722282523232a73dc00000000000000000000000000d954dadadada55d9162326dd6fdb54000000000000000000000000000000000000d9d9d9dadada000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
        drink: "000000000000000000000000000c00000e414243df1000000000000000000000000000000000000e1411100e0e0d0c000000db0d0000000000000000000000000000000012100e3a3a100e0c00000000410000000000000000000000000000000c0e100e130e11120d00000000400000000000000000000000000c0c003e110f0e0f0d101010dd0c0c0cdc0000000000000000001313110d11100d0d3dda6a0b6c3d141011110fdbd90c0000000000000d0f0f0d0e0d0e0e0ddba8a8a8a8da0d0c0d0d0e3a420d0e00000000000c1010100f100f100e55a7a93ea7190f0f0f10103adb0f100000000000485510100c10120f551312110f0d0ed810111010db101062000000000019471a530e5654d614111112110f0d0d16d90d0d924c4c4b00000000004747475347478e8e110b3a110d0f120e1654475e1515956100000000004747471c47475e2e100b8e0b10111110ac255e54158a984c000000000047471a1c474719a83eda0e101010dcaeaf1b46118a894b4b00000000005447471954471aa83e3e3e3eabacaeaeac1d14118c8a956100000000005353471947478ea8403e3e3eacacacac3e14158b898a8b6100000000001c4719471b1b8ea811113f3e3fabacac3e13158c8915574b00000000004a1a481c47478e3edc3e103e3fabacac3e138b898b151250000000000047471b1c1c1b1a3ddc3e103e3fabacac148a89141078101500000000004747474747475e3d11dcdb3e3fabacac8a14140c0c78101500000000004747474747475e3ddc3e3e3e3fabacdc0b0c0c0c7878105b00000000004747474747475edb3f3e3e3e3fabacdc78787878780d106500000000004747474747475edb11dc3e1040401310131414100f11145b00000000004747474747475edb113fdb103fde1310141014141415896300000000004747474747475edb113e10103f1213dcda0e14158b8a89630000000000000053474747473fdc3f10dc6e1342dc148b158a8a8988000000000000000000000000003f3fdb103fdd13411089898b898c8800000000000000000000000000003e3fdc103e1213ac138c89898a00000000000000000000000000000000003f11103e1213ac1489157a000000000000000000000000000000000000000c0e3e1012da797a00000000000000000000",
        toilet: "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006e6f426f706f70706f00000000000000000000000000000000000000dbdb416fdd42427070dd6f7000000000000000000000000000000000dbda6fdbda6f70dd70707070427000000000000000000000000000006edb42dbdb41db416e70707042704242700000000000000000000000dbdbdadcdbdbdc6d6e41db416f70707070dd42707000000000000000db6f6c6fdbdb42dbdbdcda6edbdb6fdc70dd6f4242704270000000dadb6edadb6ddadcdbdb6ddbdb42da426eda6f4270706f426f6fdd7000f1db6fdadbdbda42dbdb41dadb41db41dbdb6fdb6ddd1414141480141400f0f1db42db4241db42dadb41dadcdbdb6fdbdbde14dddddcdddc0e0000e2760df14241dbdc6ddb416ddb6edb41db6ddfddde10dcdddeddde000055767676f1f16f6edb426d6e416c41dbdb41dddcdcdddcdedf5ade0000560d0c0b76760cdbf16fdadb42da6e6d14ddddda0bf0dddd1255dd000055da0d0d0b76e2e277f1db41db414114dddc0cdaf1dc11f01313dd000055dadadadb0c55da76770df1db4114dfddf10c10df3a0a931414de00000d0ce2da0ddadadb0c0b768276dedd1057d93a3a3a3a0af21455dd00000d0d0dda0de20de2e20d0c0b77de969392e23a3a3a3a0b931257df00000d0ddadbda0df00ddada0df00e2d931455563a3a3a3a0b9293e0de00000d0dd9da0d0d0dda0dda0d0d0edb9314ddde3a3a3a3a0be0dfdfde0000da0df0da0de2e20dda55dae20dde551494dd3a3a3a3a0bdee0de96000000000de2da0d0d0cdadada56e2de93e055dd0a8e3a3a0bddde0000000000000000da0d0d0de2dadadb0de093dc56df0a0a0a0a0b00000000000000000000000000f00ddadadadae1dede5812da0ef1f1000000000000000000000000000000000d0de2dade96dededef1f100000000000000000000000000000000000000da0ddaddde2df1000000000000000000000000000000000000000000000000dadd960000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
        aid: "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001412df12000000000000000000000000000000000000de42720000001212adadad120000000000000000000000000000006e424241dc426d10124015adad0f00000000000000000000000000da41dc42416e70db6f10adab141414f000000000000000000000006f6e6bd96f4242706e421012ae41de1313f200000000000000006edc6ddc6c416f41dedcdbdb6cf2ae14dedcadadde0000000000006d41dc4242db6c6d426f4242db4141f1adf24010adf142426e0000da6dda42db6ddbda424441d943426fdbdb0eadad41dc4012db4243db6e6d43dbdada42416ddb6ddb6dda6c6c6dda0d12adadac12426fdc6dde701010db6fdcdadb6dda6c6ad9da9a6ae2d9d9f1121312dadb43da42a51500471010dadada6b9a6be2d7dad9d9e2d80cdada6c1144414315154a0000e2f146471010dadad9da6cd9dadadbdad96d41dbdb81154a49614a00000b0f0df1474710db6c6c6ddb6d6d4242dddc4214154947494a614900000c10f1e2f1f147f210db6ddadadc6f6d41dd151348d63a634a624a00000b0e0ef2f0f00f5347f210dcdc70dbdf8013498e3a8e3a4a4a624a000047f10ee2f1f2f1dbf15347f210f2141349498e8e8e8e8e4a624949000047474747f10df10f0bdb0d0f53464848484a8e3a8e8e8e634949630000105447474746f1db0d10d9dbdb47494948498e3a8e8e8e4a489615000010101054474746470df1f1f1f1474a4a49618e3a3a3a8e951515150000101010101054464747530c0c0f474949634a3a3a3a3a0a151515150000101010101010104746474747f147484949633a3a3a3a0b1515151500000010101010101010104647474746494948490a0a3a3a0b1515150000000000000010101010101010104747491499140b0c0c0c0c00000000000000000000000010101010101010f214149915da0ef1f100000000000000000000000000001010101010101014141415f1f10000000000000000000000000000000000001010101010141499150000000000000000000000000000000000000000000010101014140000000000000000000000000000000000000000000000000000000000000000000000000000000000",
        cash: "000000000000000000000000000000000000babc0000000000000000000000000000000000000000000000000000002727bd0000000000000000000000000000000000000000000000000029bc28280000000000000000000000000000000000000000000000000028282800000000000000000000000000000000000000000000000000006d282828000000000000000000000000000000000000000000000000002528282800000000000000000000000000000000000000000000000000262872280000000000000000000000000000000000000000000000000032282828000000000000000000000000000000000000000000000000002628270000000015000000000000000000000000000000000000110c1200262700001515140000000000000000000000000000000011de1211de10262815121515140000000000000000000000000000121312dd111211dd151315121515130000000000000000000000000000e21111dd111114151415111513debc0000000000000000000000000000e2dae2111513131514151286dc41db00000000000000000000000000000ce20cdb10a513151412869e9ddc6d0000000000000000000000000000e2d9e2f1dc151412869ead84dbdb2b00000000000000000000000000dc0c0cd90d10dbdb3d9f9c3a0a6d41db000000000000000000000000dcdb0bd90cdb6fdc6d6c92903a0bdc6ddc000000000000000000000d6a0b0cd9d90cdb72db40db63913ad7dc417300000000000000dcda6a6a0c0cd9d96bd9db29db416d92909b0bdb42db00000000000000d90c6a0c6ad9d90cd96adb2ad9dc6d86869e0bdcdc6d00000000000000dbd96a0c0c0cd9d9d96adb2a6ddc6da51515d7dbdc2c00000000000000da6ae20c6bd96a0c6a0cdb2adc6ddc151515dcdcda71000000000000000c0b0c6ad9d90bd96ad9db2adb6ddc15dcdcdbdcdbdb000000000000000000006a0c0cd90cd9d9db2adb6ddb41dcdc6c0000000000000000000000000000d96ad9d9d9d9db2adadb6ddd416d00000000000000000000000000000000000c6ad96adb296cdcdadb000000000000000000000000000000000000000000e26adb2a6adb00000000000000000000000000000000000000000000000000db6f0000000000000000000000000000",
        souvenir: "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000dada560c0000000000000000000000000000000000000000000000d9d9d8d9dadb546ed80c0c000000000000000000000000000000000c0cdadbd7dada6dd9dbdadad9dadada0c000000000000000000000c53dbd953dadbd9dadbd9d9dadad7d8dadbd8d86e0000000000000cdadbdadada6ad9dbd9d9dadbdadbdbdad8dad9dadb6e0000000000dadbdad8dadbd8da6d6ad9dadbd7d9d9d96ad8da292a71dc0000dada0cd8d9dadad9d9d9dad9d9d9dadbd8dbd9d9d8d9bd29dadc15da5453d9dad8dada52d8dadb6ad9dadad8dbdad9dadc296f72dc15f8560054dadadadadad9dbdbdad9d953dadad9dbd92a2b2a296d15faf6f7f600dadad9d7db6adadad952dbd9d6dad8dbda292abb2912140cf6f6f6f900dad9d8d8d9dad9dada0bdad9da292b296e281214d7dedfdff6f6f5f400dadada6cdbd96ad80c0c6dd9dabd72280d15d6d6dc1313dfdf13da54dad9dad8d7dbd9d9dad6d90f54d873db14f9d6d6d63ada10dfdfdfdf1400dadadad9dbd9d96fd6d6d60b0f0dfaf5f60ed6d6d6dcdfdfdf15fe0c00d9d86ed7dbda27d9d8d7d6d6d7f5f6f6fb0cdc13dfdf14fbfdfd2bda00dad9d8dbd9dada6dd9d7d653d7f4f6f4f71313131415ddfcfdfdbcdc00d9dad8d6dbd8dad9dbdedddfded65313df1314fefcfe27f9fcfe2c0000dbdad8d753dbdad9d8dedfddde13df13df15fcfcfc2b272a2b6f000000000054d6dad8dadbd80c1012dddfdffdfc260dfcfd7126dd0000000000000000000cdada6adad9dbdad8fefcfd286f5d2b2bda0000000000000000000000000000d9d7d9dadad7fbfdfc2728bd5600000000000000000000000000000000000053dad9d72afcde29da000000000000000000000000000000000000000000d96e46bd29dc0000000000000000000000000000000000000000000000000cdbde0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
        information: "00000000000000000000000000848500000000000000000000000000000000000000000000000000843a3a3a768500000000000000000000000000000000000000000000833a3a3a3a3a3a8700000000000000000000000000000000000000000086863a0a3a82878700000000000000000000000000000000000000000085148685878b8d8700000000000000000000000000000000000000000085148686878b808700000000000000000000000000000000000000000085148585878d8d870000000000000000000000000000000000000000008514858587808d8600000000000000000000000000000000000000000000797c858787780000000000000000000000000000000000000000000000000079780000000000000000000000000000000000000000000000000000dbdb712900000000000000000000000000000000000000000000000000db29294200000000000000000000000000000000000000000000dbdcda6c6b41434156000000000000000000000000000000000000df0e6cd9db0e0edc14136fdddd5500000000000000000000000000480f3f0d0e0ddb0eda11141412dd4242dc5500000000000000000000530e400ddb100d0d0edb1111121212dddc435754000000000000000000d93f0e0d0e0f0edb0ddb101214df121212dc4254000000000000000000550d0e0ddb0e0e0e0f0ddc1311df12de1211135400000000000000000049dbdcdb0f0e100e0d0d10111114121213dede100000000000000000000d56560d0f0e110d0e0ddcdcdc141212145856dd0000000000000000000dd9d9560edb0e110f0d10121210dfde966bdadc000000000000000000d9dadadb544a550e56da10100f59570c146d28db000000000000000000d96a6a6a0c0d0c0c0c0c0c0d0c0c0c14136d280000000000000000000000dbdadadf130c0c0c0c0d0c140cdadedd25290000000000000000000000dbdc6cdad9d96a250eda13e06e6fdcde15720000000000000000000000dadbdbdc12dadad8d86bda6ddb2a721574db000000000000000000000000dadbdb1413dfdbdadadbdbdc717273730000000000000000000000000000dadbdbdbdedbdadcdbdcdd717272000000000000000000000000000000000000dbdbdbdadbdbdbdcdb00000000000000000000"
    };

    // Keep original category and entrance icons; register transparent copies only for facility buildings.
    function createGroupIcons(gameContext, images) {
        var items = [], range = null;
        for (var i = 0; i < SIGN_GROUPS.length; i++) {
            var image = null;
            if (SIGN_GROUP_ICONS[i] && gameContext && typeof gameContext.getIcon === "function") {
                try { image = gameContext.getIcon(SIGN_GROUP_ICONS[i]); } catch (error) {}
            }
            items.push({ image: image, label: SIGN_GROUP_LABELS[i] });
        }
        // Omit empty pixels from the compressed data to keep building backgrounds transparent.
        function transparentPixels(pixels) {
            var data = [], rows = [];
            for (var y = 0; y < 29; y++) {
                rows.push(58 + data.length);
                var chunks = [], x = 0;
                while (x < 29) {
                    while (x < 29 && !pixels[y * 29 + x]) x++;
                    if (x === 29) break;
                    var start = x, run = [];
                    while (x < 29 && pixels[y * 29 + x]) run.push(pixels[y * 29 + x++]);
                    chunks.push([run.length, start].concat(run));
                }
                if (!chunks.length) chunks.push([0, 0]);
                chunks[chunks.length - 1][0] |= 128;
                for (var i = 0; i < chunks.length; i++) data = data.concat(chunks[i]);
            }
            var header = [];
            for (var r = 0; r < rows.length; r++) header.push(rows[r] & 255, rows[r] >> 8);
            return { type: "rle", width: 29, height: 29, data: header.concat(data) };
        }
        if (!images || typeof images.allocate !== "function") return items;
        try {
            range = images.allocate(Object.keys(SIGN_GROUP_BUILDINGS).length);
            if (!range) return items;
            var nextImage = range.start;
            for (var n = 0; n < SIGN_GROUPS.length; n++) {
                var building = SIGN_GROUP_BUILDINGS[SIGN_GROUPS[n]], data = [];
                if (!building) continue;
                for (var b = 0; b < building.length; b += 2) data.push(parseInt(building.substr(b, 2), 16));
                images.setPixelData(nextImage, transparentPixels(data));
                items[n].image = nextImage++;
            }
        } catch (error) {
            // Keep original category icons and English labels available if custom image registration fails.
            if (range) { try { images.free(range); } catch (ignored) {} }
            for (var j = 0; j < SIGN_GROUPS.length; j++) if (SIGN_GROUP_BUILDINGS[SIGN_GROUPS[j]]) items[j].image = null;
        }
        return items;
    }

    // Show three rows initially and add one row when every visible text field is filled.
    function visibleBannerRows(rows) {
        var count = 3, filled = true;
        for (var i = 0; i < rows.length; i++) {
            if (rows[i].text.trim() || rows[i].groups.some(function (group) { return !!group; }))
                count = Math.max(count, i + 1);
        }
        for (var r = 0; r < count; r++) if (!rows[r].text.trim()) filled = false;
        return filled && count < 10 ? count + 1 : count;
    }

    // Normalize display names and custom text consistently while preserving localized and custom names.
    function signName(value) {
        if (typeof value !== "string") return "";
        if (typeof value.normalize === "function") value = value.normalize("NFKC");
        return value.replace(/\{(?:BLACK|GREY|WHITE|RED|GREEN|YELLOW|TOPAZ|CELADON|BABYBLUE|PALELAVENDER|PALEGOLD|LIGHTPINK|PEARLAQUA|PALESILVER|OUTLINE|OUTLINE_OFF|SMALLFONT|TINYFONT|MEDIUMFONT|BIGFONT)\}/g, "")
            .replace(/\s+/g, " ").trim().toLowerCase();
    }
    // Resolve rotated multi-tile signs to one anchor so every piece identifies the same sign.
    function readAreaSign(gameMap, e, x, y, index) {
        if ((e.type !== "wall" && e.type !== "large_scenery") || e.isGhost || e.isHidden || !signName(e.bannerText)) return null;
        var direction = e.direction;
        if (typeof direction !== "number" || direction < 0 || direction > 3 || direction % 1 !== 0) return null;
        var position = { x: x, y: y, z: e.baseZ }, footprint = [{ x: 0, y: 0 }], anchor = e;
        if (e.type === "large_scenery") {
            var object = null;
            if (typeof objectManager !== "undefined") {
                try { object = objectManager.getObject("large_scenery", e.object); } catch (error) {}
            }
            var tiles = object && object.tiles, sequence = typeof e.sequence === "number" ? e.sequence : 0;
            if (!tiles || !tiles.length) { if (sequence !== 0) return null; }
            else {
                if (sequence < 0 || sequence % 1 !== 0 || sequence >= tiles.length) return null;
                var first = tiles[0].offset, offsets = [];
                if (!first) return null;
                for (var i = 0; i < tiles.length; i++) {
                    var offset = tiles[i].offset;
                    if (!offset || !isFinite(offset.x) || !isFinite(offset.y) || !isFinite(offset.z)
                        || (offset.x - first.x) % 32 !== 0 || (offset.y - first.y) % 32 !== 0) return null;
                    var dx = (offset.x - first.x) / 32, dy = (offset.y - first.y) / 32;
                    offsets.push({ x: direction === 0 ? dx : direction === 1 ? dy : direction === 2 ? -dx : -dy,
                        y: direction === 0 ? dy : direction === 1 ? -dx : direction === 2 ? -dy : dx,
                        z: offset.z - first.z });
                }
                position = { x: x - offsets[sequence].x, y: y - offsets[sequence].y, z: e.baseZ - offsets[sequence].z };
                if (position.x < 0 || position.y < 0 || position.x >= gameMap.size.x || position.y >= gameMap.size.y) return null;
                if (sequence !== 0) {
                    anchor = null;
                    var tile = gameMap.getTile(position.x, position.y);
                    for (var at = 0; at < tile.numElements; at++) {
                        var candidate = tile.getElement(at);
                        if (candidate.type === "large_scenery" && candidate.object === e.object && candidate.sequence === 0
                            && candidate.direction === direction && candidate.baseZ === position.z && !candidate.isGhost && !candidate.isHidden
                            && (typeof e.bannerIndex !== "number" || candidate.bannerIndex === e.bannerIndex)) { anchor = candidate; break; }
                    }
                    if (!anchor || !signName(anchor.bannerText)) return null;
                }
                footprint = offsets;
            }
        }
        var id = e.type + ":" + (typeof anchor.bannerIndex === "number" ? anchor.bannerIndex
            : position.x + ":" + position.y + ":" + position.z + ":" + e.object + ":" + direction + (e.type === "wall" ? ":" + index : ""));
        return { id: id, text: anchor.bannerText, name: signName(anchor.bannerText), object: e.object,
            objectType: e.type, direction: direction, position: position, footprint: footprint };
    }
    // Combine two forward rows and one tile on each side of every footprint tile.
    function signAreaTiles(sign, size) {
        var result = [], seen = {}, p = sign.position;
        var valid = typeof sign.direction === "number" && sign.direction >= 0 && sign.direction <= 3 && sign.direction % 1 === 0;
        var d = valid ? DELTAS[(sign.direction + 2) & 3] : null;
        if (!d) return result;
        (sign.footprint || [{ x: 0, y: 0 }]).forEach(function (tile) {
            for (var forward = 0; forward <= 1; forward++) for (var side = -1; side <= 1; side++) {
                var x = p.x + tile.x + d[0] * forward - d[1] * side;
                var y = p.y + tile.y + d[1] * forward + d[0] * side, k = x + ":" + y;
                if (!seen[k] && x >= 0 && y >= 0 && x < size.x && y < size.y) { seen[k] = true; result.push({ x: x, y: y }); }
            }
        });
        return result;
    }
    // Store ten text rules with four groups each without overwriting unrelated park settings.
    function createBannerRules(gameContext) {
        var rows = [], storage = null, matches = Object.create(null), options = {};
        // Store numeric options per park and safely handle existing rules and invalid saved values.
        function optionValue(definition, value) {
            return typeof value === "number" && isFinite(value)
                ? Math.max(definition.min, Math.min(definition.max, Math.round(value))) : definition.value;
        }
        function saveOptions() { if (storage) storage.set("guidanceOptions", { schema: 1, values: options }); }
        // Normalize text and merge groups when settings change, rather than for every guest.
        function compile() {
            matches = Object.create(null);
            for (var i = 0; i < rows.length; i++) {
                var name = signName(rows[i].text);
                if (!name) continue;
                for (var j = 0; j < 4; j++) {
                    var group = rows[i].groups[j];
                    if (!group) continue;
                    var groups = matches[name] || (matches[name] = []);
                    if (groups.indexOf(group) < 0) groups.push(group);
                }
            }
        }
        function load() {
            storage = null; var saved, savedOptions;
            try {
                if (gameContext && typeof gameContext.getParkStorage === "function") {
                    storage = gameContext.getParkStorage("Sign Guidance"); saved = storage.get("bannerRules");
                    savedOptions = storage.get("guidanceOptions");
                }
            } catch (error) {}
            rows = [];
            for (var i = 0; i < 10; i++) {
                var old = saved && saved.schema === 1 && saved.rows && saved.rows[i], groups = [];
                for (var j = 0; j < 4; j++) {
                    var group = old && old.groups && old.groups[j];
                    groups.push(SIGN_GROUPS.indexOf(group) >= 0 ? group : "");
                }
                rows.push({ text: old && typeof old.text === "string" ? old.text.slice(0, 160) : "", groups: groups });
            }
            options = {};
            GUIDANCE_OPTIONS.forEach(function (d) {
                options[d.key] = optionValue(d, savedOptions && savedOptions.schema === 1 && savedOptions.values
                    ? savedOptions.values[d.key] : undefined);
            });
            compile();
        }
        function save() { if (storage) storage.set("bannerRules", { schema: 1, rows: rows }); }
        load();
        return { load: load, rows: function () { return rows; },
            snapshot: function () { return JSON.parse(JSON.stringify({ rows: rows, options: options })); },
            replace: function (data) {
                rows = data.rows.map(function (row) { return { text: row.text, groups: row.groups.slice() }; });
                GUIDANCE_OPTIONS.forEach(function (d) { options[d.key] = optionValue(d, data.options[d.key]); });
                compile(); save(); saveOptions();
            },
            option: function (key) { return options[key]; },
            setOption: function (key, value) {
                GUIDANCE_OPTIONS.forEach(function (d) {
                    if (d.key !== key) return;
                    var next = optionValue(d, value);
                    if (next !== options[key]) { options[key] = next; saveOptions(); }
                });
            },
            resetOptions: function () {
                GUIDANCE_OPTIONS.forEach(function (d) { options[d.key] = d.value; }); saveOptions();
            },
            setText: function (row, text) {
                if (row < 0 || row >= 10 || typeof text !== "string") return;
                rows[row].text = text.slice(0, 160); compile(); save();
            },
            setGroup: function (row, slot, group) {
                if (row < 0 || row >= 10 || slot < 0 || slot >= 4 || SIGN_GROUPS.indexOf(group) < 0) return;
                rows[row].groups[slot] = group; compile(); save();
            },
            match: function (text) {
                return matches[text] ? matches[text].slice() : null;
            } };
    }

    // Calculate foot heights and edge connections on slopes using the game's coordinate rules.
    function pathHeight(base, slope, x, y) {
        if (slope === null || slope === undefined) return base;
        var values = [31 - (x & 31), y & 31, x & 31, 31 - (y & 31)];
        return base + Math.floor(values[slope] / 2);
    }
    function edgeHeight(base, slope, direction) {
        if (slope === null || slope === undefined) return base;
        if (direction === slope) return base + 16;
        return direction === ((slope + 2) & 3) ? base : null;
    }

    // Build supplemental routes from public path and facility data without changing native goals or search depth.
    // Keep movement ownership in volatile memory and persist only a protocol marker.
    function createMovementControl(gameContext) {
        var state = { claims: {}, lastTick: -1 }, owner = { held: {}, lost: {} }, localTick = 0;
        var storage = null, sharedHolder = null;
        try { storage = gameContext && gameContext.sharedStorage; } catch (error) {}
        function connect() {
            if (!storage || typeof storage.get !== "function" || typeof storage.set !== "function"
                || typeof storage.getAll !== "function") return;
            try {
                var holder = storage.getAll("guestMovementControl");
                if (holder === sharedHolder) return;
                if (storage.get("guestMovementControl.protocol") !== 1) {
                    storage.set("guestMovementControl.protocol", 1);
                    holder = storage.getAll("guestMovementControl");
                }
                if (!holder.runtime) Object.defineProperty(holder, "runtime", {
                    value: { claims: {}, lastTick: -1 }, enumerable: false, configurable: true });
                if (storage.getAll("guestMovementControl") !== holder) return;
                // Release old routes and reconnect when the game replaces its shared storage object.
                if (state !== holder.runtime) {
                    Object.keys(owner.held).forEach(function (id) { remove(id, true); });
                    state = holder.runtime;
                }
                sharedHolder = holder;
            } catch (error) {}
        }
        function time() {
            var value = typeof date !== "undefined" ? date.ticksElapsed : null;
            return typeof value === "number" && isFinite(value) ? value : localTick;
        }
        function remove(id, lost) {
            var current = state.claims[id];
            if (!current) return;
            delete current.owner.held[id];
            if (lost) current.owner.lost[id] = true;
            delete state.claims[id];
        }
        function read(id) {
            var current = state.claims[id];
            if (!current) return null;
            var at = time();
            if (current && (current.until <= at || at < current.at)) { remove(id, true); return null; }
            return current;
        }
        // Preempt lower priorities and notify the previous owner so it cannot reapply a stale route.
        function claim(id, priority) {
            var current = read(id), at = time();
            if (current && current.owner !== owner && current.priority >= priority) return false;
            if (current && current.owner !== owner) remove(id, true);
            state.claims[id] = { owner: owner, priority: priority, at: at, until: at + 80 };
            owner.held[id] = true;
            return true;
        }
        function release(id) {
            var current = state.claims[id];
            if (current && current.owner === owner) remove(id, false);
        }
        // Expire claims after two seconds of game ticks; renew valid ownership in memory each tick.
        function tick(live) {
            localTick++;
            connect();
            var at = time();
            if (at < state.lastTick) Object.keys(state.claims).forEach(function (id) { remove(id, true); });
            state.lastTick = at;
            Object.keys(owner.held).forEach(function (id) {
                var current = read(id);
                if (current && current.owner === owner) { current.at = at; current.until = at + 80; }
            });
            if (live) Object.keys(state.claims).forEach(function (id) {
                if (!live[id]) remove(id, true); else read(id);
            });
        }
        connect();
        return { claim: claim, release: release, tick: tick,
            external: function (id) { var current = read(id); return current && current.owner !== owner ? current : null; },
            // Recognize owner-issued countdown corrections for one tick without mistaking them for new native goals.
            noteCountdown: function (id, from, to) {
                var current = read(id);
                if (current && current.owner === owner && to > from)
                    current.countdown = { from: from, to: to, at: time() };
            },
            isCountdownAdjustment: function (id, from, to) {
                var current = read(id), change = current && current.owner !== owner && current.countdown;
                return !!(change && change.to === to && from >= change.from && from - change.from <= 1
                    && time() >= change.at && time() <= change.at + 1);
            },
            takeLost: function (id) { read(id); var lost = !!owner.lost[id]; delete owner.lost[id]; return lost; },
            reset: function () {
                Object.keys(owner.held).forEach(release); owner.lost = {};
            } };
    }

    function createGuidance(gameMap, pathAt, bannerRules, random, movement, writeFlag, sampleInterval) {
        writeFlag = writeFlag || function (g, name, value) { g.setFlag(name, value); };
        sampleInterval = sampleInterval || 1;
        function sampleTick() { return typeof date !== "undefined" && typeof date.ticksElapsed === "number" ? date.ticksElapsed : now; }
        var now = 0, catalogue = null, catalogueRequested = false, fieldOrder = [], fieldCursor = 0;
        var geometry = {}, geometrySize = 0;
        var plans = {}, cooldowns = {}, rideCache = {}, refreshAt = 0;
        var inventoryCache = {};
        // Map game product IDs to inventory names, excluding empty containers and admission tickets.
        var shopItems = ["balloon", "toy", "map", "photo1", "umbrella", "drink", "burger", "chips", "ice_cream", "candyfloss",
            "empty_can", "rubbish", "empty_burger_box", "pizza", "voucher", "popcorn", "hot_dog", "tentacle", "hat", "toffee_apple",
            "tshirt", "doughnut", "coffee", "empty_cup", "chicken", "lemonade", "empty_box", "empty_bottle", null, null, null, null,
            "photo2", "photo3", "photo4", "pretzel", "chocolate", "iced_tea", "funnel_cake", "sunglasses", "beef_noodles",
            "fried_rice_noodles", "wonton_soup", "meatball_soup", "fruit_juice", "soybean_milk", "sujeonggwa", "sub_sandwich",
            "cookie", "empty_bowl_red", "empty_drink_carton", "empty_juice_cup", "roast_sausage", "empty_bowl_blue"];
        var foodItems = [6, 7, 8, 9, 13, 15, 16, 17, 19, 21, 24, 35, 38, 40, 41, 42, 43, 47, 48, 52];
        var drinkItems = [5, 22, 25, 36, 37, 44, 45, 46], souvenirItems = [0, 1, 2, 3, 4, 18, 20, 32, 33, 34, 39];
        var consumables = foodItems.concat(drinkItems), consumableNames = Object.create(null);
        consumables.forEach(function (item) { consumableNames[shopItems[item]] = true; });
        var goalsByRide = {}, nativeSignals = {};
        var signRequests = {}, signFields = {}, signEdges = {}, signEdgeOrder = { keys: [], next: 0 }, names = null, namesAt = -40;
        var areaSources = {}, areaTiles = {}, areaSigns = {}, areaPresence = {}, areaGeneration = 0;
        var areaSourceOrder = { keys: [], next: 0 }, areaTileOrder = { keys: [], next: 0 };
        var areaSignOrder = { keys: [], next: 0 };
        var routeGeneration = 0;
        var signTotals, signHistory = [], signSequence = 0, signRevision = 0;
        var rideCategories = {};
        bannerRules = bannerRules || createBannerRules(null);
        random = random || function (min, max) {
            return typeof context !== "undefined" && typeof context.getRandom === "function" ? context.getRandom(min, max) : null;
        };
        var WORK = 48, FIELD_LIMIT = 4096, QUEUE_LIMIT = 128, GEOMETRY_LIMIT = 8192;
        function key(p) { return p.x + ":" + p.y + ":" + p.z; }
        function same(a, b) { return a && b && a.x === b.x && a.y === b.y && a.z === b.z; }
        // Keep activity history bounded and in memory for the current park.
        function clearSignActivity() {
            signTotals = { crossings: 0, accepted: 0, selected: 0, guided: 0, turns: 0, steps: 0,
                arrived: 0, stopped: 0, skipped: 0 };
            signHistory = []; signRevision++;
        }
        function signEntry(g, signs, status, reason, discovery) {
            var objects = [], objectRefs = [], seen = {};
            signs.forEach(function (s) {
                if (typeof s.object !== "number") return;
                if (objects.indexOf(s.object) < 0) objects.push(s.object);
                var type = s.objectType || "banner", k = type + ":" + s.object;
                if (!seen[k]) { seen[k] = true; objectRefs.push({ type: type, index: s.object }); }
            });
            var entry = { id: ++signSequence, guest: g.id, guestName: g.name || "Guest " + g.id,
                text: signs.map(function (s) { return s.text; }).join(" | "), objects: objects, objectRefs: objectRefs,
                position: signs[0].position, destination: "", target: null, status: status, reason: reason || "",
                tick: now, turns: 0, steps: 0, applied: false };
            // Record discovered and usable facilities separately to distinguish missing matches from rejected conditions.
            if (discovery && Object.keys(discovery.found).length) {
                entry.matchedTargets = Object.keys(discovery.found).map(function (kind) {
                    return (SIGN_GROUP_LABELS[SIGN_GROUPS.indexOf(kind)] || kind) + ": " + discovery.found[kind];
                }).join(", ");
                entry.usableTargets = discovery.usable;
            }
            signTotals.crossings++; signTotals[status === "Skipped" ? "skipped" : "accepted"]++;
            signHistory.unshift(entry); if (signHistory.length > 64) signHistory.pop();
            signRevision++; return entry;
        }
        function endSign(id, status, reason) {
            if (movement) movement.release(id);
            var plan = plans[id], request = signRequests[id], entry = plan && plan.signEntry || request && request.entry;
            if (!entry || entry.status === "Arrived" || entry.status === "Stopped") return;
            entry.status = status; entry.reason = reason || ""; entry.tick = now;
            signTotals[status === "Arrived" ? "arrived" : "stopped"]++; signRevision++;
        }
        function signActivity(includeRecent) {
            var totals = {}, active = 0;
            Object.keys(signTotals).forEach(function (k) { totals[k] = signTotals[k]; });
            Object.keys(plans).forEach(function (id) { if (plans[id].sign) active++; });
            return { revision: signRevision, totals: totals, active: active, pending: Object.keys(signRequests).length,
                recent: includeRecent === false ? [] : signHistory.map(function (entry) {
                    var copy = {}; Object.keys(entry).forEach(function (k) { copy[k] = entry[k]; });
                    copy.objects = entry.objects.slice();
                    copy.objectRefs = entry.objectRefs.map(function (ref) { return { type: ref.type, index: ref.index }; });
                    copy.position = { x: entry.position.x, y: entry.position.y, z: entry.position.z };
                    return copy;
                }) };
        }
        function tile(p) { return p && isFinite(p.x) && isFinite(p.y) && isFinite(p.z)
            ? { x: Math.floor(p.x / 32), y: Math.floor(p.y / 32), z: p.z } : null; }
        function ride(id) {
            if (!Object.prototype.hasOwnProperty.call(rideCache, id)) rideCache[id] = gameMap.getRide(id);
            return rideCache[id];
        }
        function open(r, allowFull) { return r && r.status === "open"
            && !(r.flags & ((1 << 6) | (1 << 7) | (allowFull ? 0 : (1 << 9)) | (1 << 10))); }
        // Ignore prices and cash restrictions in parks that do not use money.
        function noMoney() { return typeof park !== "undefined" && typeof park.getFlag === "function" && park.getFlag("noMoney"); }
        function fare(r) { return r && (r.type === 45 || noMoney()) ? 0
            : r && r.price && isFinite(r.price[0]) ? Math.max(0, r.price[0]) : Infinity; }

        // Read the facility type once and check mutable conditions such as opening status and price separately.
        function signKind(r) {
            var type = r.type;
            if (type === 35) return "information";
            if (type === 32) return "souvenir";
            if (type === 28) return "food";
            if (type === 30) return "drink";
            if (type === 36) return "toilet";
            if (type === 48) return "aid";
            if (type === 45) return "cash";
            return r.classification === "ride" ? "ride" : null;
        }
        // Share a guest's inventory across shop checks within one tick and refresh it on the next tick.
        function inventory(g) {
            if (!Object.prototype.hasOwnProperty.call(inventoryCache, g.id)) {
                var items = g.items, owned = null;
                if (Array.isArray(items)) {
                    owned = Object.create(null);
                    for (var i = 0; i < items.length; i++) if (items[i] && typeof items[i].type === "string") {
                        owned[items[i].type] = true;
                        if (consumableNames[items[i].type]) owned._foodOrDrink = true;
                    }
                }
                inventoryCache[g.id] = owned;
            }
            return inventoryCache[g.id];
        }
        function ownsItem(g, item) {
            var known = inventory(g);
            if (known) return !!known[item];
            if (typeof g.hasItem === "function") return g.hasItem({ type: item });
            return true;
        }
        // If inventory is unavailable, do not assume an item is missing and suggest a duplicate purchase.
        function missingItem(g, item) {
            return !ownsItem(g, item);
        }
        function carriesFoodOrDrink(g) {
            var known = inventory(g);
            if (known) return !!known._foodOrDrink;
            for (var i = 0; i < consumables.length; i++) if (ownsItem(g, shopItems[consumables[i]])) return true;
            return false;
        }
        // Skip owned products and compare the actual price of a needed primary or secondary product.
        function productFare(g, r, kind) {
            if ((kind === "food" || kind === "drink") && carriesFoodOrDrink(g)) return Infinity;
            var object = r.object, best = Infinity;
            if (!object) return best;
            var products = [object.shopItem, object.shopItemSecondary];
            var allowed = kind === "food" ? foodItems : kind === "drink" ? drinkItems : souvenirItems;
            for (var i = 0; i < products.length; i++) {
                var item = products[i];
                if (allowed.indexOf(item) < 0 || !missingItem(g, shopItems[item])) continue;
                var price = noMoney() ? 0 : r.price && r.price[i];
                if (typeof price === "number" && isFinite(price)) best = Math.min(best, Math.max(0, price));
            }
            return best;
        }
        function needsUmbrella(g) {
            var weather = typeof climate !== "undefined" && climate.current && climate.current.weather;
            return ["rain", "heavyRain", "thunder"].indexOf(weather) >= 0 && missingItem(g, "umbrella");
        }
        // Check the correct sales slot and price for a needed map or umbrella.
        function informationFare(g, r) {
            var object = r.object, best = Infinity;
            if (!object) return best;
            var products = [object.shopItem, object.shopItemSecondary];
            for (var i = 0; i < products.length; i++) {
                if ((products[i] !== 2 || !missingItem(g, "map")) && (products[i] !== 4 || !needsUmbrella(g))) continue;
                if (noMoney()) return 0;
                var price = r.price && r.price[i];
                if (typeof price === "number" && isFinite(price)) best = Math.min(best, Math.max(0, price));
            }
            return best;
        }
        // Prioritize urgent needs; apply separate stage-one chances based on existing destination status.
        function facilityUrgency(g, kind) {
            var value, urgent, usable;
            if (kind === "food") { value = 255 - g.hunger; usable = g.hunger <= 75; urgent = g.hunger <= 30; }
            else if (kind === "drink") { value = 255 - g.thirst; usable = g.thirst <= 75; urgent = g.thirst <= 35; }
            else if (kind === "toilet") { value = g.toilet; usable = value >= 70; urgent = value >= 150; }
            else if (kind === "aid") { value = g.nausea; usable = value >= 128; urgent = value >= 190; }
            else return 0;
            return usable ? value + (urgent ? 512 : 0) : 0;
        }
        // Preserve urgent-need protection when considering souvenirs and rides.
        function signUrgency(g, kind) {
            if (g.getFlag("leavingPark")) return kind === "exit" ? 1000 : 0;
            if (kind === "toilet" || kind === "aid" || kind === "food" || kind === "drink") return facilityUrgency(g, kind);
            if (kind === "cash") return !noMoney() && g.cash < 100 ? 255 - Math.max(0, g.cash) : 0;
            if (kind === "information") return need(g, true) !== "ride" ? 0 : needsUmbrella(g) ? 80 : missingItem(g, "map") ? 40 : 0;
            return (kind === "ride" || kind === "souvenir") && need(g, true) === "ride" ? 1 : 0;
        }
        function need(g, ignoreCash) {
            if (g.toilet >= 160) return "toilet";
            if (g.nausea >= 160) return "aid";
            if (g.thirst <= 80 && g.thirst <= g.hunger) return "drink";
            if (g.hunger <= 80) return "food";
            if (g.thirst <= 80) return "drink";
            if (!ignoreCash && !noMoney() && g.cash < 100) return "cash";
            return "ride";
        }
        // Use the configured exit thresholds, including the normal minimum energy level.
        function exitEligible(g) { return g.happiness <= (noMoney() ? 30 : 22) || g.energy <= (noMoney() ? 35 : 32); }
        // Apply intensity preferences with the existing happiness adjustment, without nausea or other rating checks.
        function signIntensityMatches(g, r) {
            var preferences = g, happiness = Math.max(0, Math.min(255, g.happiness || 0));
            return typeof r.intensity === "number" && isFinite(r.intensity) && r.intensity >= 0
                && r.intensity >= preferences.minIntensity * 100 - happiness
                && r.intensity <= Math.min(preferences.maxIntensity * 100, 1000) + happiness;
        }
        // Check guidance eligibility here; the game handles actual purchases and boarding.
        function acceptable(g, goal) {
            if (goal.kind === "exit") return (g.getFlag("leavingPark") || exitEligible(g)) && parkGate(goal.gate);
            var r = ride(goal.ride);
            if (!open(r, true)) return false;
            if (goal.kind === "ride") return signIntensityMatches(g, r);
            if (goal.kind === "information") return informationFare(g, r) <= g.cash;
            if (goal.kind === "food" || goal.kind === "drink" || goal.kind === "souvenir")
                return productFare(g, r, goal.kind) <= g.cash;
            return fare(r) <= g.cash;
        }

        function nameIndex() {
            if (names && now - namesAt < 40) return names;
            names = { exact: Object.create(null), group: Object.create(null), byGroup: null,
                selections: Object.create(null) }; namesAt = now; rideCategories = {};
            // Read research categories computed from the current game's ride types.
            var research = typeof park !== "undefined" && park.research;
            if (research) (research.inventedItems || []).concat(research.uninventedItems || []).forEach(function (item) {
                if (item.type === "ride") rideCategories[item.rideType] = item.category;
            });
            var rides = names.rides = gameMap.rides || [];
            for (var i = 0; i < rides.length; i++) {
                var r = rides[i];
                if (!r) continue;
                var name = signName(r.name);
                if (!name) continue;
                (names.exact[name] || (names.exact[name] = [])).push(r.id);
                var base = name.replace(/\s*[0-9]+$/, "").trim();
                if (base && base !== name) (names.group[base] || (names.group[base] = [])).push(r.id);
            }
            return names;
        }
        // Share candidate IDs for each group combination to avoid checking unrelated facilities for every guest.
        function groupCandidates(index, groups) {
            // Build the shared category index only for grouped guidance; exact-name signs do not need it.
            if (!index.byGroup) {
                index.byGroup = Object.create(null);
                index.rides.forEach(function (r) {
                    if (!r) return;
                    var category = signKind(r), rideCategory = category === "ride" && rideCategories[r.type];
                    if (category) (index.byGroup[category] || (index.byGroup[category] = [])).push(r.id);
                    if (rideCategory && rideCategory !== category)
                        (index.byGroup[rideCategory] || (index.byGroup[rideCategory] = [])).push(r.id);
                });
            }
            var k = groups.join("|"), cached = index.selections[k];
            if (cached) return cached;
            var ids = [], seen = {};
            for (var i = 0; i < groups.length; i++) {
                var members = index.byGroup[groups[i]] || [];
                for (var j = 0; j < members.length; j++) if (!seen[members[j]]) {
                    seen[members[j]] = true; ids.push(members[j]);
                }
            }
            index.selections[k] = ids; return ids;
        }
        // Prefer an exact name even when closed; only strip trailing numbers for base-name matching.
        function signCandidates(g, texts, discovery) {
            var index = null, ids = [], seen = {}, leaving = g.getFlag("leavingPark");
            for (var i = 0; i < texts.length; i++) {
                var groups = bannerRules.match(texts[i]);
                if (groups) groups.forEach(function (group) {
                    var kind = ["gentle", "thrill", "rollercoaster", "water", "transport"].indexOf(group) >= 0 ? "ride" : group;
                    if (kind !== "exit" && discovery.found[kind] === undefined) discovery.found[kind] = 0;
                });
                if (groups && groups.indexOf("exit") >= 0 && exitEligible(g) && !seen.exit) { ids.push(-1); seen.exit = true; }
                if (leaving || (groups && groups.length === 1 && groups[0] === "exit")) {
                    continue;
                }
                if (!index) index = nameIndex();
                var matches = groups ? groupCandidates(index, groups)
                    : index.exact[texts[i]] || index.group[texts[i]] || [];
                for (var j = 0; j < matches.length; j++) {
                    var id = matches[j];
                    if (seen[id]) continue;
                    var r = ride(id);
                    if (!r) continue;
                    var kind = signKind(r);
                    if (!kind) continue;
                    if (groups && groups.indexOf(kind) < 0
                        && !(kind === "ride" && groups.indexOf(rideCategories[r.type]) >= 0)) continue;
                    // Count and evaluate a facility only once when multiple sign texts match it.
                    seen[id] = true; discovery.found[kind] = (discovery.found[kind] || 0) + 1;
                    if (!signUrgency(g, kind) || !acceptable(g, { ride: id, kind: kind }, true)) continue;
                    ids.push(id); discovery.usable++;
                }
            }
            return ids.sort(function (a, b) { return a - b; });
        }
        function refreshSigns(readObjects) {
            names = null;
            if (readObjects !== false) {
                signEdges = {}; signEdgeOrder = { keys: [], next: 0 };
                areaSources = {}; areaTiles = {}; areaSigns = {}; areaGeneration++;
                areaSourceOrder = { keys: [], next: 0 }; areaTileOrder = { keys: [], next: 0 };
                areaSignOrder = { keys: [], next: 0 };
            }
            Object.keys(signFields).forEach(function (k) {
                var at = fieldOrder.indexOf(signFields[k]);
                if (at >= 0) fieldOrder.splice(at, 1);
            });
            signFields = {};
        }
        // Cache nearby text signs with bounded storage instead of rereading the map for each guest.
        function cacheArea(cache, order, k, value, limit) {
            if (order.keys.length < limit) order.keys.push(k);
            else { delete cache[order.keys[order.next]]; order.keys[order.next] = k; order.next = (order.next + 1) % limit; }
            cache[k] = value; return value;
        }
        function areaObjectsAt(x, y) {
            if (x < 0 || y < 0 || x >= gameMap.size.x || y >= gameMap.size.y) return [];
            var k = x + ":" + y;
            if (areaSources[k]) return areaSources[k];
            var result = [], t = gameMap.getTile(x, y);
            for (var i = 0; i < t.numElements; i++) {
                var e = t.getElement(i);
                if (e.type === "footpath" && !e.isGhost && !e.isHidden && !e.isQueue && !e.isBlockedByVehicle)
                    (result.pathLevels || (result.pathLevels = [])).push(e.baseZ);
                if ((e.type !== "wall" && e.type !== "large_scenery") || e.isGhost || e.isHidden || !signName(e.bannerText)) continue;
                var id = typeof e.bannerIndex === "number" ? e.type + ":" + e.bannerIndex : null;
                var sign = id && areaSigns[id] || readAreaSign(gameMap, e, x, y, i);
                if (!sign) continue;
                if (!areaSigns[sign.id]) {
                    sign.tiles = signAreaTiles(sign, gameMap.size);
                    cacheArea(areaSigns, areaSignOrder, sign.id, sign, GEOMETRY_LIMIT);
                }
                result.push(areaSigns[sign.id]);
            }
            return cacheArea(areaSources, areaSourceOrder, k, result, GEOMETRY_LIMIT);
        }
        // Associate overhead signs with the nearest eligible path level below them.
        function areaPathLevel(sign) {
            if (sign.pathLevel !== undefined) return sign.pathLevel;
            var level = null;
            var tiles = sign.tiles;
            for (var at = 0; at < tiles.length; at++) {
                var tx = tiles[at].x, ty = tiles[at].y;
                var levels = areaObjectsAt(tx, ty).pathLevels || [];
                for (var i = 0; i < levels.length; i++) {
                    var z = levels[i];
                    if (z > sign.position.z || sign.position.z - z > 64 || (level !== null && z <= level)) continue;
                    if (pathAt(tx, ty, z, false)) level = z;
                }
            }
            sign.pathLevel = level; return level;
        }
        // Share nearby sign geometry and covered tiles across guests.
        function areasAt(p) {
            var k = p.x + ":" + p.y;
            if (areaTiles[k]) return areaTiles[k];
            var result = [], seen = {};
            for (var x = -1; x <= 1; x++) for (var y = -1; y <= 1; y++) {
                areaObjectsAt(p.x + x, p.y + y)
                    .forEach(function (sign) {
                        if (seen[sign.id]) return;
                        var tiles = sign.tiles;
                        for (var i = 0; i < tiles.length; i++) if (tiles[i].x === p.x && tiles[i].y === p.y) {
                            seen[sign.id] = true; result.push(sign); break;
                        }
                    });
            }
            return cacheArea(areaTiles, areaTileOrder, k, result, FIELD_LIMIT);
        }
        // Moving within an area or refreshing settings is not re-entry; require a confirmed exit first.
        function observeAreas(g, p) {
            if (typeof gameMap.getRide !== "function") return;
            observeSignWalk(g, p);
            var z = g.z;
            if (!p || !isFinite(z)) { delete areaPresence[g.id]; return; }
            // Compare cached coordinates and generations instead of rebuilding state strings for stationary guests.
            var previous = areaPresence[g.id];
            if (previous && previous.x === p.x && previous.y === p.y && previous.z === z && previous.generation === areaGeneration) return;
            var current = {}, entered = [];
            areasAt(p).forEach(function (sign) {
                var level = areaPathLevel(sign);
                if (level === null || Math.abs(z - level) > 16 || Math.abs(p.z - level) > 16) return;
                current[sign.id] = true;
                if (!previous || !previous.ids[sign.id]) entered.push(sign);
            });
            var presence = previous || {};
            presence.x = p.x; presence.y = p.y; presence.z = z; presence.generation = areaGeneration; presence.ids = current;
            areaPresence[g.id] = presence;
            // Keep presence records without querying paths when the guest has entered no new sign area.
            if (!entered.length || !pathAt(p.x, p.y, p.z, false)) return;
            entered.forEach(function (sign) { requestSign(g, [sign], true); });
        }
        // Check sign direction and boundary height; exclude no-entry, hidden, and ghost signs.
        function signsOnEdge(p, direction) {
            var k = key(p) + ":" + direction;
            if (Object.prototype.hasOwnProperty.call(signEdges, k)) return signEdges[k];
            var height = edgeHeight(p.z, p.slope, direction), texts = [];
            if (height !== null) {
                var t = gameMap.getTile(p.x, p.y);
                for (var i = 0; i < t.numElements; i++) {
                    var e = t.getElement(i);
                    if (e.type !== "banner" || e.isGhost || e.isHidden || e.isNoEntry
                        || e.direction !== direction || e.baseZ !== height + 16) continue;
                    var text = signName(e.bannerText);
                    if (text) texts.push({ text: e.bannerText, name: text, object: e.object,
                        position: { x: p.x, y: p.y, z: height } });
                }
            }
            // Evict old boundary entries when full so newly visited areas can still share cached results.
            cacheArea(signEdges, signEdgeOrder, k, texts, 2048);
            return texts;
        }
        // Consider suitable rides for guests with existing destinations and no urgent need; roll after route validation.
        // Do not replace active guidance with another sign; only allow exit guidance for guests leaving the park.
        function passBanner(g, from, to, direction) {
            if (typeof gameMap.getRide !== "function" || !g.isInPark || g.animation !== "walking"
                || g.getFlag("positionFrozen") || g.getFlag("animationFrozen")) return false;
            var signs = signsOnEdge(from, direction).concat(signsOnEdge(to, (direction + 2) & 3));
            if (!signs.length) return false;
            var nav = navigator(from, false, true), links = nav ? nav.getConnectedPaths() : [];
            if (!links.some(function (n) { return n.direction === direction && !n.isQueue && same(tile(n.position), to); })) return false;
            observeSignWalk(g, to);
            return requestSign(g, signs);
        }
        function requestSign(g, signs, fromArea) {
            if (!g.isInPark || g.animation !== "walking" || g.getFlag("positionFrozen") || g.getFlag("animationFrozen")) return false;
            var reserved = movement && movement.external(g.id);
            if (reserved && reserved.priority >= 2) {
                signEntry(g, signs, "Skipped", "Movement control is reserved"); return false;
            }
            var plan = plans[g.id];
            if (typeof g.lostCountdown !== "number" || !isFinite(g.lostCountdown)
                || g.lostCountdown < 0 || plan || signRequests[g.id]) {
                signEntry(g, signs, "Skipped", plans[g.id] || signRequests[g.id] ? "Already being guided" : "Destination state unavailable");
                return false;
            }
            var existing = g.lostCountdown > 0;
            var discovery = { found: Object.create(null), usable: 0 };
            var ids = signCandidates(g, signs.map(function (s) { return s.name; }), discovery);
            var exitGuide = ids.indexOf(-1) >= 0;
            if (!exitGuide && g.getFlag("leavingPark")) { signEntry(g, signs, "Skipped", "Leaving park", discovery); return false; }
            var facilityBlocked = false, urgent = false;
            if (existing) {
                urgent = need(g, true) !== "ride";
                var beforeFilter = ids.length;
                // Allow need-based redirection to food, drinks, toilets, and first aid while protecting other shopping goals.
                ids = ids.filter(function (id) {
                    if (id === -1) return true;
                    var kind = signKind(ride(id));
                    return facilityUrgency(g, kind) > 0 || (!urgent && kind === "ride");
                });
                facilityBlocked = beforeFilter > 0 && !ids.length;
            }
            if (!ids.length) {
                signEntry(g, signs, "Skipped", existing && facilityBlocked ? "Has a destination; this group requires no destination"
                    : "No matching usable facility or need", discovery);
                return false;
            }
            if (!existing) delete cooldowns[g.id];
            // Select a destination first, then roll once using its urgency and the guest's destination status.
            var entry = signEntry(g, signs, "Routing", "", discovery);
            signRequests[g.id] = { ids: ids, expires: now + 9600, entry: entry, area: !!fromArea, existing: existing,
                control: { override: existing || exitGuide, exit: exitGuide, countdown: g.lostCountdown, ride: null, sampledAt: sampleTick() } };
            return true;
        }
        // Accept only valid integer random values; zero and one hundred percent need no random draw.
        function signChancePass(percent) {
            if (percent === 0) return false;
            if (percent === 100) return true;
            var max = percent === 50 ? 2 : percent === 20 ? 10 : 100, value = random(0, max);
            return typeof value === "number" && isFinite(value) && value % 1 === 0 && value >= 0 && value < max
                && value < percent * max / 100;
        }
        // Urgent stage-two needs always pass; use the park's configured chance for other cases.
        function guidanceChance(request, goal, urgency) {
            if (urgency > 255) return 100;
            if (urgency) return bannerRules.option(request.existing ? "facilityBusyChance" : "facilityFreeChance");
            if (request.existing && goal.kind === "ride") return bannerRules.option("rideBusyChance");
            if (request.area) return bannerRules.option("areaChance");
            return bannerRules.option(goal.kind === "ride" ? "rideFreeChance" : "otherChance");
        }
        // An existing positive countdown is allowed; yield to increases indicating a new goal or a confirmed goal change.
        function signNativeChanged(g, control, hint) {
            if (control && control.exit) return false;
            if (!control || !control.override) return g.lostCountdown !== 0;
            var extended = g.lostCountdown > control.countdown;
            if (extended && movement && movement.isCountdownAdjustment(g.id, control.countdown, g.lostCountdown)) extended = false;
            // Recognize recorded countdown corrections between tracking samples without treating them as new destinations.
            if (extended && movement && sampleInterval > 1) {
                var owner = movement.external(g.id), change = owner && owner.countdown, at = sampleTick();
                var age = change ? at - change.at : -1;
                if (change && owner.priority < 2 && age >= 0 && age <= sampleInterval
                    && change.at >= control.sampledAt && control.countdown >= change.from && control.countdown - change.from <= 1
                    && g.lostCountdown <= change.to && g.lostCountdown >= change.to - age) extended = false;
            }
            var changed = extended
                || (control.ride !== null && hint.ride !== null && control.ride !== hint.ride);
            control.countdown = g.lostCountdown;
            control.sampledAt = sampleTick();
            if (hint.ride !== null) control.ride = hint.ride;
            return changed;
        }
        function cacheSignField(k, f) {
            var keys = Object.keys(signFields);
            if (keys.length >= 32) {
                // Evict only completed route searches so concurrent requests cannot repeatedly restart each other's work.
                var oldest = null;
                keys.forEach(function (name) {
                    if (signFields[name].done && (oldest === null || signFields[name].used < signFields[oldest].used)) oldest = name;
                });
                if (oldest === null) return null;
                var at = fieldOrder.indexOf(signFields[oldest]);
                if (at >= 0) fieldOrder.splice(at, 1);
                delete signFields[oldest];
            }
            f.used = now; signFields[k] = f; fieldOrder.push(f); return f;
        }
        function walkSignField(ids) {
            var k = "ride:" + ids.join(","), f = signFields[k];
            if (f) { f.used = now; return f; }
            var seeds = [];
            ids.forEach(function (id) { seeds = seeds.concat(goalsByRide[id] || []); });
            return seeds.length ? cacheSignField(k, { heap: [], labels: {}, size: 0, done: false,
                seeds: seeds, seed: 0, portal: 0 }) || { queued: true } : null;
        }
        // Prefer the most urgent reachable group and break urgency ties by shortest walking distance.
        function signRoute(g, p) {
            var request = signRequests[g.id];
            if (!request) return null;
            var ids = request.expires >= now ? request.ids.filter(function (id) {
                if (id === -1) return exitEligible(g);
                var r = ride(id), kind = r && signKind(r);
                return kind && signUrgency(g, kind) && acceptable(g, { ride: id, kind: kind }, true);
            }) : [];
            if (!ids.length) return { invalid: true };
            // If no exit is reachable, continue with the other permitted groups for the same sign text.
            if (ids[0] === -1) {
                var exit = exitRoute(p);
                if (exit.label || exit.pending) return exit;
                ids = ids.slice(1);
                if (!ids.length) return { invalid: true };
            }
            catalogueRequested = true;
            if (!catalogue || !catalogue.ready) return { pending: true };
            var byKind = {}, batches = [];
            ids.forEach(function (id) {
                var kind = signKind(ride(id)); (byKind[kind] || (byKind[kind] = [])).push(id);
            });
            Object.keys(byKind).forEach(function (kind) { batches.push({ ids: byKind[kind], urgency: signUrgency(g, kind) }); });
            batches.sort(function (a, b) { return b.urgency - a.urgency; });
            var hasEntrance = false;
            for (var i = 0; i < batches.length;) {
                var priority = batches[i].urgency, best = null, pending = false;
                do {
                    var f = walkSignField(batches[i++].ids), slots = f && f.labels && f.labels[key(p)], label = slots && slots[0][0];
                    if (f) hasEntrance = true;
                    if (f && f.queued) { pending = true; continue; }
                    if (f && f.seedOverflow) return { invalid: true };
                    // Keep confirmed shortest routes usable even when the search reaches its work limit.
                    if (label && acceptable(g, label.goal, true)) {
                        if (!best || label.distance < best.distance) best = label;
                    } else if (f && !f.done) pending = true;
                } while (i < batches.length && batches[i].urgency === priority);
                if (pending) return { pending: true };
                if (best) return { label: best };
            }
            return { pending: false, reason: hasEntrance ? "No walking route" : "Matching targets found, but no connected entrance path" };
        }
        // Replan only the originally selected destination after path changes or route deviations.
        function fixedSignRoute(goal, p) {
            if (goal.kind === "exit") return exitRoute(p, goal.gate);
            catalogueRequested = true;
            if (!catalogue || !catalogue.ready) return { pending: true };
            var f = walkSignField([goal.ride]), slots = f && f.labels && f.labels[key(p)];
            if (f && f.queued) return { pending: true };
            if (f && f.seedOverflow) return { pending: false };
            return slots && slots[0][0] ? { label: slots[0][0] } : { pending: !!f && !f.done };
        }
        function parkGate(p) {
            if (!p) return false;
            var t = gameMap.getTile(p.x, p.y);
            for (var i = 0; i < t.numElements; i++) {
                var e = t.getElement(i);
                if (e.type === "entrance" && e.object === 2 && e.sequence === 0
                    && !e.isGhost && !e.isHidden && e.baseZ === p.z) return true;
            }
            return false;
        }
        // Search forward from the guest's connected paths to the nearest actual park entrance approach.
        function exitRoute(p, targetGate) {
            var k = "exit:" + key(p) + ":" + (targetGate ? key(targetGate) : "nearest"), f = signFields[k];
            if (!f) {
                // Reuse a completed shortest route for guests already on it; register only new search origins.
                var keys = Object.keys(signFields);
                for (var i = 0; i < keys.length; i++) {
                    var shared = signFields[keys[i]], slots = shared.exitSearch && shared.labels[key(p)];
                    if (slots && (targetGate ? same(slots[0][0].goal.gate, targetGate) : !shared.targetGate)) {
                        shared.used = now; return { label: slots[0][0] };
                    }
                }
                var seen = {}; seen[key(p)] = true;
                f = cacheSignField(k, { exitSearch: true, queue: [{ point: p, distance: 0, parent: null }],
                    cursor: 0, seen: seen, labels: {}, done: false, targetGate: targetGate });
                if (!f) return { pending: true };
            }
            f.used = now;
            var slots = f.labels[key(p)];
            return slots ? { label: slots[0][0] } : { pending: !f.done };
        }
        function expandExit(f) {
            if (f.cursor >= f.queue.length || f.cursor >= FIELD_LIMIT) { f.done = true; f.queue = []; return; }
            var item = f.queue[f.cursor++], p = item.point, nav = navigator(p, false, true), found = pathAt(p.x, p.y, p.z, false);
            if (!nav || !found) return;
            for (var d = 0; d < 4; d++) {
                if (!(nav.permittedEdges & (1 << d))) continue;
                var height = edgeHeight(p.z, found.path.slopeDirection, d);
                var gate = { x: p.x + DELTAS[d][0], y: p.y + DELTAS[d][1], z: height };
                if (height === null || gate.x < 0 || gate.y < 0 || gate.x >= gameMap.size.x || gate.y >= gameMap.size.y
                    || !parkGate(gate) || (f.targetGate && !same(gate, f.targetGate))) continue;
                var goal = { ride: -1, kind: "exit", gate: gate }, next = null;
                for (var node = item; node; node = node.parent) {
                    var label = { point: node.point, goal: goal, distance: item.distance - node.distance, next: next };
                    f.labels[key(node.point)] = [[label], []]; next = label;
                }
                f.done = true; f.queue = []; return;
            }
            nav.getConnectedPaths().forEach(function (n) {
                var q = tile(n.position), d = n.direction;
                if (d === null || !q || n.isQueue || f.seen[key(q)] || q.x !== p.x + DELTAS[d][0]
                    || q.y !== p.y + DELTAS[d][1] || !pathAt(q.x, q.y, q.z, false) || f.queue.length >= FIELD_LIMIT) return;
                f.seen[key(q)] = true; f.queue.push({ point: q, distance: item.distance + 1, parent: item });
            });
        }

        function navigator(p, queues, banners) {
            var found = pathAt(p.x, p.y, p.z, queues);
            return found ? gameMap.getPathNavigator({ x: p.x * 32, y: p.y * 32 }, found.index,
                { respectBanners: banners, includeWidePaths: true, includeQueues: queues }) : null;
        }
        function permitted(p, d, queues) {
            var nav = navigator(p, queues, true);
            return !!nav && !!(nav.permittedEdges & (1 << d));
        }

        // Reverse searches must still respect no-entry banners on the actual departure tile.
        function predecessors(p) {
            var k = key(p);
            if (Object.prototype.hasOwnProperty.call(geometry, k)) return geometry[k];
            var nav = navigator(p, false, false), result = [];
            if (nav) {
                var connected = nav.getConnectedPaths();
                for (var i = 0; i < connected.length; i++) {
                    var n = connected[i], q = tile(n.position), d = n.direction;
                    if (d === null || n.isQueue || !q
                        || q.x !== p.x + DELTAS[d][0] || q.y !== p.y + DELTAS[d][1]) continue;
                    if (permitted(q, (d + 2) & 3, false)) result.push(q);
                }
            }
            if (geometrySize < GEOMETRY_LIMIT) { geometry[k] = result; geometrySize++; }
            return result;
        }
        function structure(p, type, id) {
            if (!p || p.x <= 0 || p.y <= 0 || p.x >= gameMap.size.x - 1 || p.y >= gameMap.size.y - 1) return null;
            var t = gameMap.getTile(p.x, p.y);
            for (var i = 0; i < t.numElements; i++) {
                var e = t.getElement(i);
                if (!e.isGhost && !e.isHidden && e.type === type && e.ride === id && e.baseZ === p.z) return e;
            }
            return null;
        }
        function approach(x, y, height, direction, queues) {
            var result = null;
            for (var i = 0; i < 2; i++) {
                var z = height - i * 16, found = pathAt(x, y, z, queues);
                if (!found || edgeHeight(z, found.path.slopeDirection, direction) !== height
                    || !permitted({ x: x, y: y, z: z }, direction, queues)) continue;
                if (result) return null;
                result = { x: x, y: y, z: z, direction: direction };
            }
            return result;
        }
        function outside(position, id, queues) {
            var p = tile(position), e = structure(p, "entrance", id);
            if (!e || e.direction < 0 || e.direction > 3) return null;
            return approach(p.x - DELTAS[e.direction][0], p.y - DELTAS[e.direction][1], p.z, e.direction, queues);
        }
        function addGoal(goal, portals) {
            if (!portals.length) return;
            goal.portals = portals;
            if (!goalsByRide[goal.ride]) goalsByRide[goal.ride] = [];
            goalsByRide[goal.ride].push(goal);
        }

        function addRide(r) {
            if (!open(r, true)) return;
            var category = signKind(r);
            var stations = r.stations || [], stops = [];
            for (var s = 0; s < stations.length; s++) if (stations[s].start) stops.push(s);
            for (var j = 0; j < stops.length; j++) {
                var s = stops[j], station = stations[s], goal = { ride: r.id, station: s, kind: category };
                if (r.classification !== "ride") {
                    var p = tile(station.start), portals = [];
                    if (category && structure(p, "track", r.id)) for (var d = 0; d < 4; d++) {
                        var q = approach(p.x - DELTAS[d][0], p.y - DELTAS[d][1], p.z, d, false);
                        if (q) portals.push({ point: q, distance: 0 });
                    }
                    if (category) addGoal(goal, portals);
                    continue;
                }
                if (!category) continue;
                var entry = outside(station.entrance, r.id, true);
                if (!entry || !permitted(entry, entry.direction, true)) continue;
                var task = { goal: goal, queue: [{ point: entry, distance: 0, entry: tile(station.entrance) }],
                    cursor: 0, seen: {}, portals: [] };
                catalogue.tasks.push(task);
            }
        }

        // Process facility and queue approaches incrementally; do not search vehicle routes or tracks.
        function catalogueWork() {
            if (!catalogue) catalogue = { rides: gameMap.rides || [], index: 0, tasks: [], ready: false };
            if (catalogue.ready) return;
            for (var r = 0; r < 2 && catalogue.index < catalogue.rides.length; r++) addRide(catalogue.rides[catalogue.index++]);
            for (var work = 0; work < 16 && catalogue.tasks.length; work++) {
                var task = catalogue.tasks[0];
                if (task.cursor >= task.queue.length || task.cursor >= QUEUE_LIMIT) {
                    if (task.goal.kind) addGoal(task.goal, task.portals);
                    catalogue.tasks.shift(); continue;
                }
                var item = task.queue[task.cursor++], p = item.point, k = key(p);
                if (task.seen[k]) continue;
                task.seen[k] = true;
                var found = pathAt(p.x, p.y, p.z, true);
                if (!found) continue;
                if (!found.path.isQueue) { task.portals.push(item); continue; }
                if (found.path.ride !== task.goal.ride || found.path.station !== task.goal.station) continue;
                var nav = navigator(p, true, false), links = nav ? nav.getConnectedPaths() : [];
                for (var i = 0; i < links.length; i++) {
                    var n = links[i], q = tile(n.position), d = n.direction;
                    if (d === null || !q || task.seen[key(q)]) continue;
                    if (task.queue.length < QUEUE_LIMIT && permitted(q, (d + 2) & 3, true))
                        task.queue.push({ point: q, distance: item.distance + 1, entry: p });
                }
            }
            catalogue.ready = catalogue.index === catalogue.rides.length && !catalogue.tasks.length;
        }
        function push(heap, label) {
            var i = heap.length; heap.push(label);
            while (i > 0) {
                var parent = (i - 1) >> 1;
                if (heap[parent].distance <= label.distance) break;
                heap[i] = heap[parent]; i = parent;
            }
            heap[i] = label;
        }
        function pop(heap) {
            var result = heap[0], last = heap.pop();
            if (heap.length) {
                var i = 0;
                while (i * 2 + 1 < heap.length) {
                    var child = i * 2 + 1;
                    if (child + 1 < heap.length && heap[child + 1].distance < heap[child].distance) child++;
                    if (heap[child].distance >= last.distance) break;
                    heap[i] = heap[child]; i = child;
                }
                heap[i] = last;
            }
            return result;
        }

        // Share shortest-walking-path searches for identical candidates and expand within a fixed budget.
        function expand(f) {
            if (f.exitSearch) { expandExit(f); return; }
            if (f.seed < f.seeds.length) {
                var goal = f.seeds[f.seed], portal = goal.portals[f.portal++];
                if (f.heap.length < FIELD_LIMIT) push(f.heap, { point: portal.point, goal: goal,
                    distance: portal.distance, next: null });
                else f.seedOverflow = true;
                if (f.portal === goal.portals.length) { f.seed++; f.portal = 0; }
                return;
            }
            if (!f.heap.length || f.size >= FIELD_LIMIT) {
                f.done = true; f.heap = []; return;
            }
            var label = pop(f.heap), k = key(label.point), slots = f.labels[k];
            if (!slots) slots = f.labels[k] = [[], []];
            var group = slots[0];
            if (group.length) return;
            group.push(label); f.size++;
            var previous = predecessors(label.point);
            for (var i = 0; i < previous.length; i++) push(f.heap, { point: previous[i], goal: label.goal,
                distance: label.distance + 1, next: label });
        }
        function reset(preservePlans, reason, trigger) {
            routeGeneration++;
            refreshSigns();
            catalogue = null; catalogueRequested = false; fieldOrder = []; fieldCursor = 0;
            geometry = {}; geometrySize = 0; goalsByRide = {};
            if (!preservePlans) {
                Object.keys(signRequests).forEach(function (id) { endSign(id, "Stopped", reason || "routing_reset"); });
                Object.keys(plans).forEach(function (id) { drop(id, reason || "routing_reset", trigger); });
                plans = {}; cooldowns = {}; nativeSignals = {}; signRequests = {};
                if (reason !== "toggle_changed" && reason !== "map_resized") areaPresence = {};
                if (!signTotals || reason === "map_changed") clearSignActivity();
            }
            rideCache = {}; inventoryCache = {}; refreshAt = now + 2400;
        }
        // Preserve the selected destination and remaining walking budget when refreshing route caches.
        function invalidate(action, rideId) {
            reset(true);
            if (typeof rideId === "number" && /^(ridecreate|ridedemolish)$/.test(action)) {
                Object.keys(nativeSignals).forEach(function (id) {
                    if (nativeSignals[id].ride === rideId) nativeSignals[id].ride = null;
                });
            }
            // Cancel only plans for the facility whose entrance, track, or operating configuration changed.
            if (typeof rideId === "number" && /^(ride(create|demolish|entranceexitplace|entranceexitremove|setsetting|setvehicle)|trackplace)$/.test(action)) {
                Object.keys(plans).forEach(function (id) {
                    var label = plans[id].label;
                    if (label.goal.ride === rideId)
                        drop(id, "ride_structure_changed", action);
                });
            }
        }

        function drop(id, reason) {
            if (!plans[id] && !signRequests[id]) return;
            endSign(id, "Stopped", reason || "route_unavailable");
            delete plans[id]; delete signRequests[id]; cooldowns[id] = now + 1200;
        }

        // Start guidance and record its walking budget only after validating the next path connection.
        function guided(id, changed, g) {
            var plan = plans[id];
            // Count applied guidance and turns separately from destination selection.
            if (plan && plan.sign && plan.signEntry) {
                var entry = plan.signEntry;
                // Set the leaving flag only after exit guidance is applied, preserving the original route on failure.
                if (g && plan.label.goal.kind === "exit" && !g.getFlag("leavingPark")) writeFlag(g, "leavingPark", true, plan.label.point);
                if (!entry.applied) {
                    entry.applied = true; signTotals.guided++; entry.walked = 0; entry.maxWalk = bannerRules.option("walkLimit");
                    plan.signWalked = 0; plan.signWalkPoint = plan.label.point;
                }
                if (changed) { entry.turns++; signTotals.turns++; }
                entry.status = "Guiding"; entry.tick = now;
                plan.signExpected = { from: plan.label.point, to: plan.label.next && plan.label.next.point };
                signRevision++;
            }
        }
        // Count adjacent tile transitions after guidance starts; ignore stationary ticks and nonadjacent jumps.
        function observeSignWalk(g, p) {
            var plan = plans[g.id];
            if (plan && plan.signEntry && plan.signEntry.applied && movement
                && (movement.takeLost(g.id) || movement.external(g.id))) {
                drop(g.id, "Movement control lost"); return true;
            }
            if (!p || !plan || !plan.sign || !plan.signEntry || !plan.signEntry.applied || g.animation !== "walking") return false;
            if (plan.signExpected && !same(p, plan.signExpected.from)) {
                if (same(p, plan.signExpected.to)) { plan.signEntry.steps++; signTotals.steps++; signRevision++; }
                delete plan.signExpected;
            }
            var previous = plan.signWalkPoint;
            if (!previous || same(previous, p)) return false;
            if (Math.abs(p.x - previous.x) + Math.abs(p.y - previous.y) === 1 && Math.abs(p.z - previous.z) <= 16) {
                plan.signWalked++; plan.signEntry.walked = plan.signWalked; signRevision++;
            }
            plan.signWalkPoint = { x: p.x, y: p.y, z: p.z };
            // Finish on arrival at the approach path even when no further movement command is issued.
            var last = plan.label;
            if (last.next && same(p, last.next.point)) last = last.next;
            if (same(p, last.point) && !last.next && pathAt(p.x, p.y, p.z, false)) {
                if (last.goal.kind === "exit") writeFlag(g, "parkEntranceChosen", false, p);
                endSign(g.id, "Arrived", "Reached approach path");
                delete plans[g.id]; delete signRequests[g.id]; cooldowns[g.id] = now + 1200;
                return true;
            }
            if (plan.signWalked < plan.signEntry.maxWalk) return false;
            drop(g.id, "Guidance limit reached (" + plan.signEntry.maxWalk + " walked tiles)");
            return true;
        }

        function tick(live, guests) {
            now++; rideCache = {}; inventoryCache = {};
            if (typeof gameMap.getRide !== "function" || typeof gameMap.getPathNavigator !== "function") return;
            if (now >= refreshAt) reset(true);
            // Prepare facility entrances and queue data only when guidance actually needs them.
            if (catalogueRequested) catalogueWork();
            var idle = 0;
            for (var work = 0; work < WORK && fieldOrder.length; work++) {
                var f = fieldOrder[fieldCursor++ % fieldOrder.length];
                if (f.done) { if (++idle >= fieldOrder.length) break; continue; }
                idle = 0; expand(f);
            }
            // The caller already limits cleanup frequency; avoid checking a second clock that may differ after toggling.
            if (live) {
                Object.keys(plans).forEach(function (id) {
                    if (!live[id] || plans[id].expires < now) drop(id, live[id] ? "tracking_timeout" : "guest_removed");
                });
                Object.keys(cooldowns).forEach(function (id) { if (!live[id] || cooldowns[id] < now) delete cooldowns[id]; });
                Object.keys(nativeSignals).forEach(function (id) { if (!live[id]) delete nativeSignals[id]; });
                Object.keys(areaPresence).forEach(function (id) { if (!live[id]) delete areaPresence[id]; });
                Object.keys(signRequests).forEach(function (id) {
                    if (!live[id] || signRequests[id].expires < now) {
                        endSign(id, "Stopped", !live[id] ? "guest_removed" : "tracking_timeout"); delete signRequests[id];
                    }
                });
            }
        }
        // Observe native search-failure countdowns and briefly wait for the corresponding thought to become public.
        function nativeHint(g) {
            var count = g.lostCountdown, state = nativeSignals[g.id];
            if (!state) state = nativeSignals[g.id] = { countdown: count, ride: null, boundary: -1, until: 0, readAt: -8 };
            if (count === 0 || count > state.countdown) { state.ride = null; state.until = 0; state.boundary = -1; }
            state.countdown = count;
            if ((count === 59 || count === 29) && state.boundary !== count) {
                state.boundary = count; state.since = now; state.until = now + 240; state.readAt = now - 8;
            }
            // Thoughts may remain hidden for up to 220 ticks; recheck at eight-tick intervals.
            if (count > 0 && state.until > 0 && state.until >= now && state.readAt + 8 <= now) {
                state.readAt = now;
                var thoughts = g.thoughts || [];
                for (var i = 0; i < thoughts.length; i++) {
                    var t = thoughts[i], r = t.type === "cant_find" && t.freshness === 1
                        && t.freshTimeout <= Math.min(8, now - state.since) ? ride(t.item) : null;
                    if (r && open(r, true)) {
                        state.ride = r.id; state.until = 0; delete cooldowns[g.id]; break;
                    }
                }
            }
            return state;
        }

        // Guide only to sign-requested destinations and yield when the native goal changes.
        function step(g, p, allowChoice) {
            if (typeof gameMap.getRide !== "function") return null;
            if (observeSignWalk(g, p)) return { hold: true };
            var plan = plans[g.id];
            // Do not search for destinations or modify movement without a sign request.
            if (!plan && !signRequests[g.id]) { delete nativeSignals[g.id]; return null; }
            if (g.getFlag("positionFrozen") || g.getFlag("animationFrozen")) { drop(g.id, "Guest movement is paused"); return null; }
            var reserved = movement && movement.external(g.id);
            if (reserved && reserved.priority >= 2) { drop(g.id, "Movement control is reserved"); return null; }
            var hint = g.getFlag("leavingPark") ? { ride: null } : nativeHint(g);
            if (!g.isInPark || (g.getFlag("leavingPark") && !isExitGuided(g)) || (plan && plan.expires < now)) {
                endSign(g.id, "Stopped", plan && plan.expires < now ? "tracking_timeout" : "guest_leaving");
                if (plan) drop(g.id, plan.expires < now ? "tracking_timeout" : "guest_leaving");
                delete signRequests[g.id]; return null;
            }
            // Record the starting goal state for permitted redirects without changing the guest's native destination.
            var request = signRequests[g.id], control = plan && plan.sign ? plan.signControl : request && request.control;
            if ((request || (plan && plan.sign)) && signNativeChanged(g, control, hint)) {
                endSign(g.id, "Stopped", "native_goal_changed");
                delete signRequests[g.id];
                if (plan && plan.sign) { drop(g.id, "native_goal_changed"); delete cooldowns[g.id]; plan = null; }
            }
            request = signRequests[g.id];
            if (request && !request.approved) {
                if (!allowChoice) return { resume: true };
                var proposal = signRoute(g, p);
                if (proposal && proposal.pending) return { hold: true, pending: true };
                if (proposal && proposal.label) {
                    request.control.exit = proposal.label.goal.kind === "exit";
                    var urgency = facilityUrgency(g, proposal.label.goal.kind);
                    request.entry.chance = guidanceChance(request, proposal.label.goal, urgency);
                }
                if (!proposal || !proposal.label) {
                    endSign(g.id, "Stopped", proposal && proposal.reason || "No usable walking route"); delete signRequests[g.id];
                } else if (!signChancePass(request.entry.chance)) {
                    // Roll once per crossing or entry after validating all conditions and the route; preserve native movement on failure.
                    request.entry.status = "Skipped"; request.entry.reason = urgency
                        ? "Facility guidance skipped (" + request.entry.chance + "% roll)" : request.existing && !request.control.exit
                        ? "Kept existing destination (" + request.entry.chance + "% roll)"
                        : (request.area ? "Area sign" : "Sign") + " skipped (" + request.entry.chance + "% roll)";
                    signTotals.accepted--; signTotals.skipped++; signRevision++; delete signRequests[g.id];
                } else {
                    request.approved = true; request.entry.reason = urgency ? urgency > 255
                        ? "Urgent facility need (100%)" : "Facility guidance (" + request.entry.chance + "% roll)"
                        : request.existing && !request.control.exit ? "Redirected from existing destination (" + request.entry.chance + "% roll)"
                        : request.area ? "Guided by area sign (" + request.entry.chance + "% roll)" : request.control.exit ? "Exit threshold met" : "Matched destination";
                    // Retain the successful request's history entry when starting guidance.
                    delete cooldowns[g.id];
                }
            }
            // Extend tracking only on actual tile movement to support long routes and replanning.
            if (plan && plan.sign && !same(p, plan.lastPoint)) { plan.lastPoint = p; plan.expires = now + 9600; }
            // Validate stationary guests within the tracking interval and share duplicate checks within a sample.
            if (plan && (allowChoice || now >= (plan.validateAt || 0))) {
                plan.validateAt = now + Math.min(8, sampleInterval);
                if (!pathAt(p.x, p.y, p.z, false)) { drop(g.id, "Guest left the walking path"); return null; }
                if (!acceptable(g, plan.label.goal, plan.sign)
                    || (plan.label.goal.kind !== "exit" && !signUrgency(g, plan.label.goal.kind))) {
                    drop(g.id, "destination_changed"); return null;
                }
            }
            if (!allowChoice) return !plan && signRequests[g.id] ? { resume: true } : null;
            if (!plan && !signRequests[g.id]) return null;
            if (!plan && (!cooldowns[g.id] || cooldowns[g.id] <= now)) {
                var sign = signRequests[g.id] ? signRoute(g, p) : null;
                if (sign && sign.invalid) { endSign(g.id, "Stopped", "No usable target"); delete signRequests[g.id]; return null; }
                if (sign && !sign.label) {
                    if (!sign.pending) { endSign(g.id, "Stopped", sign.reason || "No walking route"); delete signRequests[g.id]; }
                    return { hold: true, pending: sign.pending };
                }
                var chosen = sign && sign.label;
                if (chosen) {
                    plan = plans[g.id] = { label: chosen, guest: g.id, expires: now + 9600, sign: !!sign,
                        generation: routeGeneration, lastPoint: p };
                    if (sign) {
                        plan.signControl = signRequests[g.id].control;
                        var entry = plan.signEntry = signRequests[g.id].entry, target = ride(chosen.goal.ride);
                        entry.status = "Selected"; entry.target = chosen.goal.ride;
                        entry.destination = chosen.goal.kind === "exit" ? "Park Exit" : target ? target.name || "Ride " + target.id : "Unknown";
                        signTotals.selected++; signRevision++; delete signRequests[g.id];
                    }
                }
            }
            if (!plan) return null;
            var label = plan.label;
            if (plan.sign && (plan.generation !== routeGeneration
                || (!same(p, label.point) && !(label.next && same(p, label.next.point))))) {
                    var revisedSign = fixedSignRoute(label.goal, p);
                    if (revisedSign.label) {
                        label = plan.label = revisedSign.label; plan.generation = routeGeneration;
                    }
                    else if (revisedSign && revisedSign.pending) return { hold: true, pending: true };
                    else { drop(g.id, "banner_route_unavailable"); return null; }
            }
            if (!same(p, label.point)) {
                if (label.next && same(p, label.next.point)) {
                    label = plan.label = label.next;
                }
                else { drop(g.id, "route_deviated"); return null; }
            }
            if (!label.next) {
                // Clear only the cached exit choice at the reached entrance so native behavior can use that entrance.
                if (plan.sign && label.goal.kind === "exit") {
                    writeFlag(g, "leavingPark", true, label.point); writeFlag(g, "parkEntranceChosen", false, label.point);
                }
                endSign(g.id, "Arrived", "Reached approach path");
                delete plans[g.id]; delete signRequests[g.id]; cooldowns[g.id] = now + 1200;
                return { hold: true };
            }
            return { point: label.next.point };
        }
        function isExitGuided(g) { return !!((plans[g.id] && plans[g.id].sign && plans[g.id].label.goal.kind === "exit")
            || (signRequests[g.id] && signRequests[g.id].control.exit)); }
        reset();
        return { tick: tick, step: step, reset: reset, invalidate: invalidate, drop: drop, guided: guided,
            trackedIds: function () {
                var ids = Object.keys(plans);
                Object.keys(signRequests).forEach(function (id) { if (!plans[id]) ids.push(id); });
                return ids;
            },
            forgetArea: function (id) { delete areaPresence[id]; },
            goal: function (id) { return plans[id] ? plans[id].label.goal : null; },
            allowed: function (g, goal) {
                rideCache = {}; inventoryCache = {};
                return acceptable(g, goal) && (goal.kind === "exit" || signUrgency(g, goal.kind) > 0);
            },
            takeControl: function (id) {
                // Preempt routine movement guidance only after validating the first path connection.
                if (movement && !movement.claim(id, 2)) { drop(id, "Movement control is reserved"); return false; }
                if (movement) movement.takeLost(id);
                return true;
            },
            passBanner: passBanner, observeAreas: observeAreas, refreshSigns: refreshSigns, signActivity: signActivity,
            isExitGuided: isExitGuided };
    }

    // Index sign locations incrementally, then query only their influence tiles.
    function createSignWatch(gameMap) {
        var size = gameMap.size, cursor = 0, sources = {}, byId = {}, coverage = {}, cachedTiles = null;
        var phases = [[], [], []], tileCount = 0;
        var dirty = {}, dirtyOrder = [], dirtyCursor = 0, revision = 0;
        function key(x, y) { return x + ":" + y; }
        function valid(x, y) { return x >= 0 && y >= 0 && x < size.x && y < size.y; }
        function queue(x, y) {
            if (!valid(x, y)) return;
            var k = key(x, y);
            if (!dirty[k]) { dirty[k] = true; dirtyOrder.push({ x: x, y: y }); }
        }
        function adjust(points, amount) {
            points.forEach(function (p) {
                if (!valid(p.x, p.y)) return;
                var k = key(p.x, p.y), old = coverage[k];
                if (!old && amount > 0) {
                    // Assign each new tile to the smallest bucket to spread queries across three ticks regardless of location.
                    var phase = 0;
                    for (var i = 1; i < phases.length; i++) if (phases[i].length < phases[phase].length) phase = i;
                    old = coverage[k] = { x: p.x, y: p.y, count: amount, phase: phase, index: phases[phase].length };
                    phases[phase].push(old); tileCount++;
                } else if (old) {
                    old.count += amount;
                    if (old.count <= 0) {
                        var bucket = phases[old.phase], last = bucket.pop();
                        if (last !== old) { bucket[old.index] = last; last.index = old.index; }
                        delete coverage[k]; tileCount--;
                    }
                }
            });
            cachedTiles = null; revision++;
        }
        function read(x, y) {
            var k = key(x, y), previous = sources[k] || [];
            previous.forEach(function (source) {
                adjust(source.points, -1);
                if (source.id !== null && byId[source.id]) {
                    delete byId[source.id][k]; if (!Object.keys(byId[source.id]).length) delete byId[source.id];
                }
            });
            delete sources[k];
            var tile = gameMap.getTile(x, y), result = [];
            for (var i = 0; i < tile.numElements; i++) {
                var e = tile.getElement(i), type = e.type;
                if ((type !== "banner" && type !== "wall" && type !== "large_scenery") || e.isGhost || e.isHidden) continue;
                var id = typeof e.bannerIndex === "number" && e.bannerIndex >= 0 ? e.bannerIndex : null, points = [];
                if (signName(e.bannerText)) {
                    if (type === "banner" && !e.isNoEntry && e.direction >= 0 && e.direction < 4) {
                        points = [{ x: x, y: y }, { x: x + DELTAS[e.direction][0], y: y + DELTAS[e.direction][1] }];
                    } else if (type !== "banner" && (type !== "large_scenery" || !e.sequence)) {
                        var sign = readAreaSign(gameMap, e, x, y, i);
                        if (sign) points = signAreaTiles(sign, size);
                    }
                }
                if (!points.length && id === null) continue;
                result.push({ id: id, points: points }); adjust(points, 1);
                if (id !== null) (byId[id] || (byId[id] = {}))[k] = { x: x, y: y };
            }
            if (result.length) sources[k] = result;
        }
        function refreshId(id) {
            var entries = byId[id];
            if (!entries) return false;
            Object.keys(entries).forEach(function (k) { queue(entries[k].x, entries[k].y); }); return true;
        }
        function refreshAt(x, y) {
            (sources[key(x, y)] || []).forEach(function (source) { if (source.id !== null) refreshId(source.id); });
            queue(x, y);
        }
        function action(e) {
            if (!e || (e.result && e.result.error)) return;
            var a = e.args || {}, name = e.action;
            if (a.flags & 64) return;
            if (!/^(banner(place|remove|setname|setstyle)|signset(name|style)|wall(place|remove)|largescenery(place|remove)|clearscenery|tilemodify|footpathremove)$/.test(name)) return;
            if (typeof a.id === "number" && refreshId(a.id)) return;
            if (typeof a.x === "number" && typeof a.y === "number") {
                var x = Math.floor(a.x / 32), y = Math.floor(a.y / 32);
                refreshAt(x, y);
                if (name === "tilemodify") refreshAt(a.x, a.y);
                if (name === "largesceneryplace") {
                    var object = null;
                    try { if (typeof objectManager !== "undefined") object = objectManager.getObject("large_scenery", a.object); } catch (error) {}
                    if (object && object.tiles) object.tiles.forEach(function (tile) {
                        var p = tile.offset, d = a.direction;
                        if (!p || !isFinite(p.x) || !isFinite(p.y) || p.x % 32 || p.y % 32) { cursor = 0; return; }
                        var dx = p.x / 32, dy = p.y / 32;
                        queue(x + (d === 0 ? dx : d === 1 ? dy : d === 2 ? -dx : -dy),
                            y + (d === 0 ? dy : d === 1 ? -dx : d === 2 ? -dy : dx));
                    });
                    else cursor = 0;
                }
            } else if (typeof a.x1 === "number" && typeof a.y1 === "number") {
                var l = Math.floor(Math.min(a.x1, a.x2) / 32), r = Math.floor(Math.max(a.x1, a.x2) / 32);
                var t = Math.floor(Math.min(a.y1, a.y2) / 32), b = Math.floor(Math.max(a.y1, a.y2) / 32);
                Object.keys(sources).forEach(function (k) {
                    var pos = k.split(":");
                    if (+pos[0] >= l && +pos[0] <= r && +pos[1] >= t && +pos[1] <= b) refreshAt(+pos[0], +pos[1]);
                });
            } else cursor = 0;
        }
        function reset() {
            size = gameMap.size; cursor = 0; sources = {}; byId = {}; coverage = {}; cachedTiles = null;
            phases = [[], [], []]; tileCount = 0;
            dirty = {}; dirtyOrder = []; dirtyCursor = 0; revision++;
        }
        return { action: action, reset: reset,
            tick: function () {
                // Process sign edits first and scan the map in batches to avoid a full-map pause on activation.
                for (var i = 0; i < 32 && dirtyCursor < dirtyOrder.length; i++) {
                    var p = dirtyOrder[dirtyCursor++]; delete dirty[key(p.x, p.y)]; read(p.x, p.y);
                }
                if (dirtyCursor >= dirtyOrder.length) { dirtyOrder = []; dirtyCursor = 0; }
                for (var n = 0; n < 256 && cursor < size.x * size.y; n++, cursor++) read(cursor % size.x, Math.floor(cursor / size.x));
            },
            tiles: function (phase) {
                if (phase !== undefined) return phases[phase];
                if (!cachedTiles) cachedTiles = Object.keys(coverage).map(function (k) { return coverage[k]; });
                return cachedTiles;
            },
            contains: function (x, y) { return !!coverage[key(x, y)]; },
            state: function () { return { indexing: cursor < size.x * size.y, scanned: cursor, total: size.x * size.y,
                tiles: tileCount, revision: revision }; }
        };
    }

    function create(gameMap, gameContext, runtime) {
        var enabled = true, clock = 0, records = {}, networkBlocked = false;
        var nearbyIds = {}, trackAt = {}, SCAN_INTERVAL = 3, TRACK_INTERVAL = 3;
        var movement = createMovementControl(gameContext);
        var watch = createSignWatch(gameMap);
        // Check for the required path APIs instead of relying on a game version number.
        var navigationAvailable = typeof gameMap.getPathNavigator === "function"
            && typeof gameMap.getAllEntitiesOnTile === "function" && typeof gameMap.getEntity === "function";
        var pathGeneration = 0, bannerRules = createBannerRules(gameContext);
        var guidance = createGuidance(gameMap, guidedPath, bannerRules,
            typeof gameContext.getRandom === "function" ? function (min, max) { return gameContext.getRandom(min, max); } : null, movement,
            function (g, name, value, point) {
                if (runtime && runtime.active()) runtime.flag(g, name, value, guidance.goal(g.id), point);
                else g.setFlag(name, value);
            }, TRACK_INTERVAL);
        function valid(x, y) { return x > 0 && y > 0 && x < gameMap.size.x - 1 && y < gameMap.size.y - 1; }

        // Support separated path levels and slopes; reject hidden, overlapping, or obstructed paths.
        function guidedPath(x, y, z, allowQueue) {
            if (!valid(x, y)) return null;
            var tile = gameMap.getTile(x, y), path = null, index = -1, elements = [];
            for (var i = 0; i < tile.numElements; i++) {
                var e = tile.getElement(i);
                if (e.isGhost) continue;
                elements.push(e);
                if (e.type === "footpath" && e.baseZ === z) {
                    if (path) return null;
                    path = e; index = i;
                }
            }
            if (!path || path.isHidden || path.isBlockedByVehicle || (path.isQueue && !allowQueue)) return null;
            var top = z + (path.slopeDirection === null ? 24 : 40);
            for (var i = 0; i < elements.length; i++) {
                var e = elements[i];
                if (e.type === "footpath" && e !== path) {
                    var otherTop = e.baseZ + (e.slopeDirection === null ? 24 : 40);
                    if (e.baseZ < top && otherTop > z) return null;
                } else if ((e.type === "large_scenery" || e.type === "entrance" || e.type === "track")
                    && e.baseZ < top && e.clearanceZ > z) return null;
            }
            return { path: path, index: index };
        }
        // Normalize slope heights through cached path geometry to avoid false level changes or teleports.
        function locate(x, y, z, previous) {
            var tx = Math.floor(x / 32), ty = Math.floor(y / 32);
            if (previous && previous.x === tx && previous.y === ty && previous.generation === pathGeneration
                && Math.abs(z - pathHeight(previous.z, previous.slope, x, y)) <= 2) return previous;
            var tile = gameMap.getTile(tx, ty), result = null;
            for (var i = 0; i < tile.numElements; i++) {
                var e = tile.getElement(i);
                if (e.type !== "footpath" || e.isGhost || e.isHidden
                    || Math.abs(z - pathHeight(e.baseZ, e.slopeDirection, x, y)) > 2) continue;
                if (!guidedPath(tx, ty, e.baseZ, true)) continue;
                if (result) return null;
                result = { z: e.baseZ, slope: e.slopeDirection };
            }
            return result;
        }

        function canRedirect(x, y, z, direction, target) {
            var current = guidedPath(x, y, z), next = guidedPath(target.x, target.y, target.z);
            if (!current || !next || !(next.path.edges & (1 << ((direction + 2) & 3)))) return false;
            var nav = gameMap.getPathNavigator({ x: x * 32, y: y * 32 }, current.index,
                { respectBanners: true, includeWidePaths: true });
            if (!nav || !(nav.permittedEdges & (1 << direction))) return false;
            var connected = nav.getConnectedPaths(), found = false;
            for (var i = 0; i < connected.length; i++) {
                var n = connected[i], p = n.position;
                if (n.direction === null || n.isQueue) continue;
                if (n.direction === direction && Math.floor(p.x / 32) === target.x && Math.floor(p.y / 32) === target.y
                    && p.z === target.z) found = true;
            }
            return found;
        }

        // Preserve walking offsets when redirecting without changing coordinates or native facility goals.
        function redirect(g, tx, ty, chosen, proposed, target) {
            var dst = g.destination, destinationX = target.x * 32 + 16, destinationY = target.y * 32 + 16;
            var offset = (proposed & 1) ? dst.y - (ty + DELTAS[proposed][1]) * 32 - 16
                : dst.x - (tx + DELTAS[proposed][0]) * 32 - 16;
            offset = Math.max(-3, Math.min(4, offset));
            if (chosen & 1) {
                destinationX = Math.max(destinationX - 3, Math.min(destinationX + 3, g.x));
                destinationY += offset;
            } else {
                destinationX += offset;
                destinationY = Math.max(destinationY - 3, Math.min(destinationY + 3, g.y));
            }
            g.direction = chosen;
            g.destination = { x: destinationX, y: destinationY };
        }

        // Distinguish adjacent boundary crossings from area entries and evaluate each once.
        function observe(g) {
            if (!enabled || !navigationAvailable || !g || g.type !== "guest") return;
            if (runtime && runtime.active() && runtime.pending(g.id)) return;
            var x = g.x, y = g.y, z = g.z, tx = Math.floor(x / 32), ty = Math.floor(y / 32), id = g.id;
            if (!valid(tx, ty)) {
                delete records[id]; guidance.drop(id, "Guest left the walking path"); guidance.observeAreas(g, null); return;
            }
            var r = records[id], location = locate(x, y, z, r);
            if (!location) {
                delete records[id]; guidance.drop(id, "Guest left the walking path"); guidance.observeAreas(g, null); return;
            }
            z = location.z;
            if (!r) {
                r = records[id] = { x: tx, y: ty, z: z, incoming: -1, handled: true,
                    slope: location.slope, generation: pathGeneration };
            } else if (r.z !== z || r.x !== tx || r.y !== ty) {
                var incoming = -1;
                for (var d = 0; d < 4; d++)
                    if (tx - r.x === DELTAS[d][0] && ty - r.y === DELTAS[d][1]
                        && edgeHeight(r.z, r.slope, d) !== null
                        && edgeHeight(r.z, r.slope, d) === edgeHeight(z, location.slope, (d + 2) & 3)) incoming = d;
                if (incoming >= 0) {
                    guidance.passBanner(g, { x: r.x, y: r.y, z: r.z, slope: r.slope },
                        { x: tx, y: ty, z: z, slope: location.slope }, incoming);
                }
                r.x = tx; r.y = ty; r.z = z; r.incoming = incoming; r.handled = incoming < 0;
            }
            r.slope = location.slope; r.generation = pathGeneration;
            var point = { x: tx, y: ty, z: z, slope: location.slope };
            guidance.observeAreas(g, point);
            // Observe guidance state and apply direction changes only while the guest is walking.
            var waiting = guidance.step(g, point, false);
            if (waiting && waiting.hold) return;
            if (waiting && waiting.resume) r.handled = false;
            if (r.handled || (Math.abs(x - tx * 32 - 16) > 8 || Math.abs(y - ty * 32 - 16) > 8)) return;

            // Do not clamp the native countdown; exclude departures and frozen movement as appropriate.
            if (!g.isInPark || g.animation !== "walking" || (g.getFlag("leavingPark") && !guidance.isExitGuided(g))
                || g.getFlag("positionFrozen") || g.getFlag("animationFrozen")) return;
            var dst = g.destination, dx = Math.floor(dst.x / 32) - tx, dy = Math.floor(dst.y / 32) - ty;
            if (dx === 0 && dy === 0) return;
            r.handled = true;
            var proposed = -1;
            for (var d = 0; d < 4; d++) if (dx === DELTAS[d][0] && dy === DELTAS[d][1]) proposed = d;
            if (proposed < 0 || g.direction !== proposed) return;
            var route = guidance.step(g, point, true);
            if (route) {
                if (route.hold) { if (route.pending) r.handled = false; return; }
                var target = route.point, direction = -1;
                for (var d = 0; d < 4; d++) if (target.x === tx + DELTAS[d][0] && target.y === ty + DELTAS[d][1]) direction = d;
                if (direction >= 0 && canRedirect(tx, ty, z, direction, target)) {
                    if (!guidance.takeControl(g.id)) return;
                    // In multiplayer, count guidance and set its walking budget only after command application is confirmed.
                    if (runtime && runtime.active()) {
                        // If the direction and leaving flag already match, observe movement without sending a command.
                        if (direction === proposed && (guidance.goal(g.id).kind !== "exit" || g.getFlag("leavingPark"))) {
                            guidance.guided(g.id, false, g); return;
                        }
                        if (!runtime.route(g, point, direction, proposed, target, guidance.goal(g.id))) r.handled = false;
                        return;
                    }
                    if (direction !== proposed) redirect(g, tx, ty, direction, proposed, target);
                    guidance.guided(g.id, direction !== proposed, g);
                    return;
                }
                guidance.drop(g.id, "next_tile_unavailable");
            }
        }

        function invalidate(action, rideId) {
            pathGeneration++; guidance.invalidate(action, rideId);
        }
        function reset(reason, trigger) {
            records = {}; pathGeneration++; guidance.reset(false, reason, trigger);
            nearbyIds = {}; trackAt = {};
            movement.reset();
            if (reason === "map_changed" || reason === "map_resized") watch.reset();
        }
        function changeMap() {
            bannerRules.load();
            if (typeof ui !== "undefined" && ui.tool && ui.tool.id === "sign-guidance.sign-range") ui.tool.cancel();
            if (typeof ui !== "undefined" && typeof ui.closeWindows === "function") {
                ui.closeWindows("sign-guidance-range");
                ui.closeWindows("sign-guidance-signs");
                ui.closeWindows("sign-guidance-guest");
                ui.closeWindows("sign-guidance-groups");
                ui.closeWindows("sign-guidance-options");
                ui.closeWindows("sign-guidance");
            }
            reset("map_changed", "map.change");
        }
        function setEnabled(value) {
            enabled = !!value; reset("toggle_changed", "toggle");
        }
        // Invalidate route caches only for changes affecting terrain or facility connections.
        function handleAction(e) {
            if (!e || (e.result && e.result.error)) return;
            var action = e.action, args = e.args || {};
            // Ghost previews do not change real path connections, so preserve route and sign caches.
            if (args.flags & 64) return;
            watch.action(e);
            // Name changes refresh sign candidates without replacing active walking destinations.
            if (action === "ridesetname" || action === "bannersetname" || action === "signsetname") guidance.refreshSigns();
            if (action === "mapchangesize") { reset("map_resized", action); return; }
            if (/^(footpath(place|layoutplace|remove|additionplace|additionremove)|banner(place|remove|setstyle)|((small|large)scenery|wall)(place|remove)|clearscenery|tilemodify|land(buyrights|lower|raise|setheight|setrights|smooth)|water(lower|raise|setheight)|parkentrance(place|remove)|ride(create|demolish|entranceexitplace|entranceexitremove|setstatus|setsetting|setvehicle)|track(design|place|remove|setbrakespeed)|mazeplacetrack|mazesettrack)$/.test(action)) {
                invalidate(action, args.ride);
            }
        }

        // Observe only sign influence tiles and tracked guests without enumerating the park's entire guest population.
        function tick() {
            // A controller without the synchronized adapter must not modify multiplayer game state directly.
            if (typeof network !== "undefined" && network.mode !== "none" && !(runtime && runtime.active())) {
                if (!networkBlocked) { reset("multiplayer_unavailable"); networkBlocked = true; }
                return;
            }
            networkBlocked = false;
            clock++;
            if (!enabled || !navigationAvailable) return;
            watch.tick();
            var all = [], live = {}, tracked = {};
            // Poll tracked guests every three ticks even while they remain inside a sign area.
            guidance.trackedIds().forEach(function (id) {
                tracked[id] = true; live[id] = true;
                if (trackAt[id] !== undefined && clock < trackAt[id]) return;
                trackAt[id] = clock + TRACK_INTERVAL;
                var g = gameMap.getEntity(+id);
                if (g && g.type === "guest") {
                    var r = records[id];
                    // Stop guidance after an unobserved multi-tile jump instead of guessing the walking distance.
                    if (r && Math.abs(Math.floor(g.x / 32) - r.x) + Math.abs(Math.floor(g.y / 32) - r.y) > 1)
                        guidance.drop(id, "Tracking skipped path tiles");
                    if (r) r.handled = false;
                    all.push(g);
                } else { guidance.drop(id, "guest_removed"); delete live[id]; }
            });
            // Query every tile once per three ticks without processing all watched tiles in the same tick.
            var seen = {}, indexing = watch.state().indexing;
            watch.tiles((clock - 1) % SCAN_INTERVAL).forEach(function (p) {
                var nearby = gameMap.getAllEntitiesOnTile("guest", { x: p.x * 32, y: p.y * 32 });
                for (var i = 0; i < nearby.length; i++) {
                    var g = nearby[i], id = g.id;
                    if (!seen[id] && !tracked[id]) all.push(g);
                    seen[id] = true; nearbyIds[id] = clock;
                }
            });
            Object.keys(nearbyIds).forEach(function (id) {
                if (!indexing && clock - nearbyIds[id] >= SCAN_INTERVAL) {
                    delete nearbyIds[id];
                    // Verify only missing guests before clearing presence, since they may have moved to another scan bucket.
                    // Tracked guests already check position and area exits on their own schedule; avoid duplicate lookups.
                    if (tracked[id]) return;
                    var g = gameMap.getEntity(+id);
                    if (g && g.type === "guest" && watch.contains(Math.floor(g.x / 32), Math.floor(g.y / 32))) {
                        nearbyIds[id] = clock; all.push(g);
                    } else { guidance.forgetArea(id); delete records[id]; return; }
                }
                live[id] = true;
            });
            // Do not use a partial nearby guest list to clear another controller's park-wide ownership.
            movement.tick();
            // Keep periodic cleanup bounded rather than scanning every state dictionary on each tick.
            guidance.tick(clock % 40 === 1 ? live : null, all);
            for (var n = 0; n < all.length; n++) observe(all[n]);
            // Stagger initial tracking by guest ID, then retain the three-tick interval.
            var remaining = {};
            guidance.trackedIds().forEach(function (id) {
                remaining[id] = true;
                if (trackAt[id] === undefined) trackAt[id] = clock + 1 + (+id % TRACK_INTERVAL);
            });
            Object.keys(trackAt).forEach(function (id) {
                if (remaining[id]) return;
                delete trackAt[id];
                // Discard cached positions when guidance ends outside the influence area.
                if (nearbyIds[id] === undefined) { delete records[id]; guidance.forgetArea(id); }
            });
        }
        return { tick: tick, observe: observe, reset: reset, changeMap: changeMap, invalidate: invalidate,
            scanState: function () { var state = watch.state(); state.tracked = guidance.trackedIds().length;
                state.scanInterval = SCAN_INTERVAL; state.trackInterval = TRACK_INTERVAL; return state; },
            settings: function () { var data = bannerRules.snapshot(); data.enabled = enabled; return data; },
            applySettings: function (data) {
                bannerRules.replace(data); guidance.refreshSigns(false);
                if (enabled !== data.enabled) setEnabled(data.enabled);
            },
            // Revalidate position, original movement state, and actual path connections before applying synchronized commands.
            applyNetwork: function (command) {
                var g = gameMap.getEntity(command.id);
                if (!enabled || !g || g.type !== "guest" || !g.isInPark || g.animation !== "walking"
                    || g.getFlag("positionFrozen") || g.getFlag("animationFrozen")
                    || Math.floor(g.x / 32) !== command.x || Math.floor(g.y / 32) !== command.y
                    || g.direction !== command.from || g.destination.x !== command.destination[0]
                    || g.destination.y !== command.destination[1] || g.lostCountdown > command.countdown
                    || (g.getFlag("leavingPark") && command.goal.kind !== "exit")) return false;
                var location = locate(g.x, g.y, g.z, null);
                if (!location || location.z !== command.z || !guidance.allowed(g, command.goal)) return false;
                if (command.target) {
                    if (Math.abs(g.x - command.x * 32 - 16) > 8 || Math.abs(g.y - command.y * 32 - 16) > 8
                        || !canRedirect(command.x, command.y, command.z, command.direction, command.target)) return false;
                    if (command.direction !== command.from)
                        redirect(g, command.x, command.y, command.direction, command.from, command.target);
                }
                if (command.leave) g.setFlag("leavingPark", true);
                if (command.clearEntrance) g.setFlag("parkEntranceChosen", false);
                return true;
            },
            confirmNetwork: function (command, applied) {
                if (!applied) guidance.drop(command.id, "Network step expired or changed");
                else if (command.target) guidance.guided(command.id, command.direction !== command.from, gameMap.getEntity(command.id));
            },
            handleAction: handleAction, setEnabled: setEnabled,
            bannerRows: bannerRules.rows,
            option: bannerRules.option, setOption: bannerRules.setOption, resetOptions: bannerRules.resetOptions,
            signActivity: guidance.signActivity,
            setBannerText: function (row, text) { bannerRules.setText(row, text); guidance.refreshSigns(false); },
            setBannerGroup: function (row, slot, group) { bannerRules.setGroup(row, slot, group); guidance.refreshSigns(false); },
            isEnabled: function () { return enabled; } };
    }

    // Plan routes and chances only on the server; apply guest changes to every peer through synchronized commands.
    function createNetworkController(gameMap, gameContext) {
        if (typeof gameContext.registerAction !== "function" || typeof gameContext.executeAction !== "function")
            return create(gameMap, gameContext);
        var action = "sign-guidance.network", pending = {}, outbox = [], token = 0, sequence = 0, lastSequence = 0;
        var epoch = "", revision = 0, wanted = null, queuedRevision = 0, ready = false, booting = false;
        var previousMode = null, frame = 0, lastActivity = -1, stateDue = true, uiRevision = 0, remoteActivity = null;
        var settingsFailed = false;
        var lastError = "", lastErrorFrame = -80;
        var storage = gameContext.getParkStorage("Sign Guidance"), seed = 0x5f3759df;
        function mode() { return typeof network === "undefined" ? "none" : network.mode; }
        function now() { return typeof date === "undefined" ? frame : date.ticksElapsed; }
        function clone(value) { return JSON.parse(JSON.stringify(value)); }
        function packetBytes(value) {
            var text = JSON.stringify(value), bytes = 0;
            for (var i = 0; i < text.length; i++) {
                var code = text.charCodeAt(i);
                if (code < 128) bytes++; else if (code < 2048) bytes += 2;
                else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length
                    && text.charCodeAt(i + 1) >= 0xdc00 && text.charCodeAt(i + 1) <= 0xdfff) { bytes += 4; i++; }
                else bytes += 3;
            }
            return bytes;
        }
        function integer(value, min, max) { return typeof value === "number" && isFinite(value) && value % 1 === 0 && value >= min && value <= max; }
        function point(p) { return p && integer(p.x, 0, gameMap.size.x - 1) && integer(p.y, 0, gameMap.size.y - 1) && integer(p.z, 0, 65535); }
        function editable() { return mode() !== "client"; }
        function active() { return mode() === "server" && ready; }
        function error(message) { return { error: 1, errorTitle: "Sign Guidance", errorMessage: message }; }
        function reportError(result) {
            if (!result || !result.error) return;
            var message = result.errorMessage || "Could not apply the change.";
            if (message === lastError && frame - lastErrorFrame < 80) return;
            lastError = message; lastErrorFrame = frame;
            if (typeof ui !== "undefined" && typeof ui.showError === "function") ui.showError("Sign Guidance", message);
        }
        // Send server-private random outcomes so client count and UI activity do not affect the game's shared RNG.
        function random(min, max) {
            if (mode() === "none") return gameContext.getRandom(min, max);
            var range = max - min, limit = 4294967296 - 4294967296 % range, value;
            do { seed = (seed * 1664525 + 1013904223) >>> 0; value = ((seed >>> 16) | (seed << 16)) >>> 0; } while (value >= limit);
            return min + value % range;
        }
        var simulationContext = { getRandom: random, getParkStorage: function (name) { return gameContext.getParkStorage(name); } };
        Object.defineProperty(simulationContext, "sharedStorage", { get: function () { return gameContext.sharedStorage; } });
        function command(g, p, goal) {
            return { id: g.id, token: ++token, x: p.x, y: p.y, z: p.z, from: g.direction,
                destination: [g.destination.x, g.destination.y], countdown: g.lostCountdown,
                goal: goal.kind === "exit" ? { kind: "exit", ride: -1, gate: clone(goal.gate) } : { kind: goal.kind, ride: goal.ride } };
        }
        var core = create(gameMap, simulationContext, {
            active: active, pending: function (id) { return !!pending[id]; },
            route: function (g, p, direction, proposed, target, goal) {
                if (outbox.length >= 128) return false;
                var item = command(g, p, goal); item.direction = direction; item.target = clone(target);
                item.leave = goal.kind === "exit";
                pending[g.id] = item; outbox.push(item); return true;
            },
            flag: function (g, name, value, goal, at) {
                if (!goal || goal.kind !== "exit") return;
                var item = pending[g.id];
                if (!item) {
                    item = command(g, at || { x: Math.floor(g.x / 32), y: Math.floor(g.y / 32), z: g.z }, goal);
                    pending[g.id] = item; outbox.push(item);
                }
                if (name === "leavingPark" && value) item.leave = true;
                if (name === "parkEntranceChosen" && !value) item.clearEntrance = true;
            }
        });
        function readState() {
            var saved = storage.get("networkState");
            epoch = saved && saved.schema === 1 ? saved.epoch : "";
            revision = saved && saved.schema === 1 ? saved.revision : 0; queuedRevision = revision;
            if (mode() !== "none" && saved && typeof saved.enabled === "boolean") core.setEnabled(saved.enabled);
        }
        readState();
        previousMode = mode();
        function validSettings(s) {
            return s && typeof s.enabled === "boolean" && Array.isArray(s.rows) && s.rows.length === 10
                && s.rows.every(function (r) { return r && typeof r.text === "string" && r.text.length <= 160
                    && Array.isArray(r.groups) && r.groups.length === 4
                    && r.groups.every(function (g) { return SIGN_GROUPS.indexOf(g) >= 0; }); })
                && s.options && GUIDANCE_OPTIONS.every(function (d) { return integer(s.options[d.key], d.min, d.max); });
        }
        function validCommand(c) {
            return c && integer(c.id, 0, 1000000) && integer(c.token, 1, 2147483647) && point(c)
                && integer(c.from, 0, 3) && Array.isArray(c.destination) && c.destination.length === 2
                && c.destination.every(function (v) { return integer(v, 0, 131071); }) && integer(c.countdown, 0, 255)
                && c.goal && ["food", "drink", "toilet", "aid", "cash", "souvenir", "information", "ride", "exit"].indexOf(c.goal.kind) >= 0
                && (c.goal.kind === "exit" ? c.goal.ride === -1 && point(c.goal.gate) : integer(c.goal.ride, 0, 65534))
                && (!c.leave && !c.clearEntrance || c.goal.kind === "exit")
                && (c.target ? point(c.target) && integer(c.direction, 0, 3)
                    && c.target.x === c.x + DELTAS[c.direction][0] && c.target.y === c.y + DELTAS[c.direction][1]
                    : c.leave === true || c.clearEntrance === true);
        }
        function query(e) {
            // Validate the sender and payload bounds to prevent clients from impersonating host commands.
            var p = e && e.args;
            if (mode() === "none") return error("The network session has ended.");
            if (mode() !== "none" && (!network.currentPlayer
                || (mode() === "server" && e.player !== network.currentPlayer.id)
                || (mode() === "client" && e.player === network.currentPlayer.id))) return error("Only the host can change guidance.");
            if (!p || p.schema !== 1 || typeof p.epoch !== "string" || p.epoch.length > 64
                || !integer(p.revision, 0, 2147483647) || packetBytes(p) > 60000) return error("Invalid guidance data.");
            if (p.op === "config" && validSettings(p.settings)) return {};
            if (p.op === "moves" && integer(p.sequence, 1, 2147483647) && integer(p.tick, 0, 4294967295)
                && Array.isArray(p.commands) && p.commands.length <= 128 && p.commands.every(validCommand)) return {};
            if (p.op === "activity" && p.activity && Array.isArray(p.activity.recent) && p.activity.recent.length <= 64
                && p.activity.totals && integer(p.activity.revision, 0, 2147483647)) return {};
            return error("Invalid guidance data.");
        }
        function acknowledge(c, applied) {
            if (mode() !== "server" || !pending[c.id] || pending[c.id].token !== c.token) return;
            delete pending[c.id]; core.confirmNetwork(c, applied);
        }
        function execute(e) {
            var rejected = query(e); if (rejected.error) return rejected;
            var p = e.args;
            if (p.op === "config") {
                var initialWanted = mode() === "server" && wanted && wanted.revision === 0 ? wanted : null;
                if (p.boot === true) {
                    if (p.epoch === epoch && revision >= p.revision) return {};
                    epoch = p.epoch; lastSequence = 0; sequence = 0; revision = 0;
                    pending = {}; outbox = []; core.reset("network_session"); ready = true; booting = false;
                }
                if (p.epoch !== epoch || p.revision <= revision) return {};
                core.applySettings(p.settings); revision = p.revision; queuedRevision = Math.max(queuedRevision, revision);
                storage.set("networkState", { schema: 1, epoch: epoch, revision: revision, enabled: p.settings.enabled });
                if (wanted && wanted.revision <= revision) wanted = null;
                if (initialWanted && JSON.stringify(initialWanted.settings) !== JSON.stringify(p.settings)) wanted = initialWanted;
                uiRevision++; stateDue = true;
            } else if (p.op === "moves") {
                // Allow late joiners to apply commands without prior routing history; reject duplicate and old-park commands.
                if (p.epoch !== epoch || p.revision !== revision || p.sequence <= lastSequence) {
                    p.commands.forEach(function (c) { acknowledge(c, false); }); return {};
                }
                lastSequence = p.sequence;
                p.commands.forEach(function (c) {
                    var applied = now() >= p.tick && now() - p.tick <= 16 && core.applyNetwork(c);
                    acknowledge(c, applied);
                });
            } else if (p.epoch === epoch && p.revision === revision && mode() === "client") {
                remoteActivity = clone(p.activity);
            }
            return {};
        }
        gameContext.registerAction(action, query, execute);
        function send(packet, callback) {
            packet.schema = 1;
            try { gameContext.executeAction(action, packet, function (result) {
                if (callback) callback(result || {}); reportError(result);
            }); } catch (failure) { var result = error("Could not send the guidance update."); if (callback) callback(result); reportError(result); }
        }
        function updateSettings(change) {
            if (!editable()) return;
            var settings = clone(wanted ? wanted.settings : core.settings()); change(settings);
            if (!validSettings(settings)) return;
            settingsFailed = false;
            if (mode() === "none") { core.applySettings(settings); uiRevision++; return; }
            // Retain the latest edits while waiting for the server's initialization command.
            if (!ready) { wanted = { revision: 0, settings: settings }; uiRevision++; bootstrap(); return; }
            var update = { op: "config", epoch: epoch, revision: ++queuedRevision, settings: settings };
            wanted = update; uiRevision++;
            send(update, function (result) { if (result.error && wanted === update) { wanted = null; settingsFailed = true; uiRevision++; } });
        }
        function bootstrap() {
            if (booting) return;
            booting = true;
            var id = String(Date.now()) + ":" + now(), settings = clone(wanted ? wanted.settings : core.settings());
            send({ op: "config", epoch: id, revision: 1, boot: true, settings: settings }, function (result) {
                if (result.error) booting = false;
                else if (wanted && wanted.revision === 0) updateSettings(function () {});
            });
        }
        function activitySnapshot() {
            var state = core.signActivity();
            state.recent.forEach(function (entry) {
                ["text", "guestName", "destination", "reason", "matchedTargets"].forEach(function (k) {
                    if (typeof entry[k] === "string") entry[k] = entry[k].slice(0, 160);
                });
                entry.objects = entry.objects.slice(0, 4); entry.objectRefs = entry.objectRefs.slice(0, 4);
            });
            while (packetBytes(state) > 55000 && state.recent.length) state.recent.pop();
            return state;
        }
        function tick() {
            frame++;
            var currentMode = mode();
            if (previousMode !== currentMode) {
                core.reset("network_mode_changed"); pending = {}; outbox = []; ready = false; booting = false;
                previousMode = currentMode; seed = (0x5f3759df ^ now()) >>> 0; uiRevision++;
            }
            if (currentMode === "none") { core.tick(); return; }
            if (currentMode !== "server") return;
            if (!ready) { bootstrap(); return; }
            core.tick();
            if (outbox.length) {
                var commands = outbox.splice(0, 128);
                send({ op: "moves", epoch: epoch, revision: revision, sequence: ++sequence, tick: now(), commands: commands },
                    function (result) { if (result.error) commands.forEach(function (c) { acknowledge(c, false); }); });
            }
            if (frame % 40 === 0 || stateDue) {
                var summary = core.signActivity(false);
                if (stateDue || summary.revision !== lastActivity) {
                    lastActivity = summary.revision; stateDue = false;
                    send({ op: "activity", epoch: epoch, revision: revision, activity: activitySnapshot() });
                }
            }
        }
        if (mode() === "server") bootstrap();
        return { tick: tick, handleAction: core.handleAction,
            changeMap: function () {
                core.changeMap(); storage = gameContext.getParkStorage("Sign Guidance"); readState();
                pending = {}; outbox = []; wanted = null; ready = false; booting = false; remoteActivity = null;
                lastSequence = 0; stateDue = true; settingsFailed = false; uiRevision++;
            },
            joined: function () { stateDue = true; }, canEdit: editable, settingsRevision: function () { return uiRevision; },
            scanState: function () { return mode() === "client" ? null : core.scanState(); },
            settingsStatus: function () { return settingsFailed ? "Change not applied." : wanted || booting ? "Waiting for server." : "Saved automatically."; },
            bannerRows: function () { return wanted ? wanted.settings.rows : core.bannerRows(); },
            option: function (key) { return wanted ? wanted.settings.options[key] : core.option(key); },
            isEnabled: function () { return wanted ? wanted.settings.enabled : core.isEnabled(); },
            setEnabled: function (value) { updateSettings(function (s) { s.enabled = !!value; }); },
            setBannerText: function (row, text) { updateSettings(function (s) { if (s.rows[row]) s.rows[row].text = text.slice(0, 160); }); },
            setBannerGroup: function (row, slot, group) { updateSettings(function (s) { if (s.rows[row]) s.rows[row].groups[slot] = group; }); },
            setOption: function (key, value) { updateSettings(function (s) {
                GUIDANCE_OPTIONS.forEach(function (d) { if (d.key === key) s.options[key] = Math.max(d.min, Math.min(d.max, Math.round(value))); });
            }); },
            resetOptions: function () { updateSettings(function (s) { GUIDANCE_OPTIONS.forEach(function (d) { s.options[d.key] = d.value; }); }); },
            signActivity: function (includeRecent) {
                if (mode() !== "client" || !remoteActivity) return core.signActivity(includeRecent);
                if (includeRecent !== false) return clone(remoteActivity);
                return { revision: remoteActivity.revision, totals: clone(remoteActivity.totals),
                    active: remoteActivity.active, pending: remoteActivity.pending, recent: [] };
            }
        };
    }

    // Use only map selection highlights; do not modify signs, terrain, or guest state.
    function openSignRange(gameMap) {
        if (typeof ui === "undefined") return;
        var existing = ui.getWindow("sign-guidance-range");
        if (existing) { existing.bringToFront(); return; }
        if (!ui.tileSelection || typeof ui.activateTool !== "function") {
            if (typeof ui.showError === "function") ui.showError("Sign Range", "Range previews are unavailable in this game version.");
            return;
        }
        var toolId = "sign-guidance.sign-range", window = null, held = false, grid = false, shownTiles = [];
        function draw() { ui.tileSelection.range = null; ui.tileSelection.tiles = shownTiles; }
        function show(e) {
            if (!window) return false;
            var sign = null;
            if (e && e.mapCoords && typeof e.tileElementIndex === "number") {
                var x = Math.floor(e.mapCoords.x / 32), y = Math.floor(e.mapCoords.y / 32);
                if (x >= 0 && y >= 0 && x < gameMap.size.x && y < gameMap.size.y) {
                    var tile = gameMap.getTile(x, y), index = e.tileElementIndex;
                    if (index >= 0 && index < tile.numElements) {
                        var element = tile.getElement(index);
                        sign = readAreaSign(gameMap, element, x, y, index);
                    }
                }
            }
            var tiles = sign ? signAreaTiles(sign, gameMap.size) : [];
            shownTiles = tiles.map(function (p) { return { x: p.x * 32, y: p.y * 32 }; }); draw();
            window.findWidget("range-status").text = sign ? "Sign: " + sign.position.x + ", " + sign.position.y
                + " | Front range: " + tiles.length + " tiles" : "Point at a text sign.";
            return tiles.length > 0;
        }
        function finish() {
            ui.tileSelection.range = null; ui.tileSelection.tiles = [];
            if (grid && typeof ui.hideGridlines === "function") ui.hideGridlines();
            grid = false;
            var old = window; window = null;
            if (old && typeof old.close === "function") old.close();
        }
        window = ui.openWindow({ classification: "sign-guidance-range", title: "Sign Range", width: 366, height: 112,
            widgets: [
                { type: "label", x: 12, y: 26, width: 342, height: 14, text: "Point at a sign to see its range." },
                { type: "label", x: 12, y: 44, width: 342, height: 14, text: "Click to pin. Right-click to close." },
                { type: "label", name: "range-status", x: 12, y: 64, width: 342, height: 14, text: "Point at a text sign." },
                { type: "label", x: 12, y: 84, width: 342, height: 14, text: "Affects guests on nearby paths at this level." }
            ], onClose: function () {
                window = null;
                if (ui.tool && ui.tool.id === toolId) ui.tool.cancel();
            } });
        ui.activateTool({ id: toolId, cursor: "picker", filter: ["wall", "large_scenery"],
            onStart: function () { if (typeof ui.showGridlines === "function") { ui.showGridlines(); grid = true; } },
            onMove: function (e) { if (window) { if (held) draw(); else show(e); } },
            onDown: function (e) { held = show(e); }, onFinish: finish });
    }

    // Without a public API for the native guest window, show a separate read-only guest information window.
    function openGuestInfo(gameMap, id) {
        if (typeof ui === "undefined" || typeof gameMap.getEntity !== "function") return;
        var first = gameMap.getEntity(id);
        if (!first || first.type !== "guest") return;
        if (typeof ui.closeWindows === "function") ui.closeWindows("sign-guidance-guest");
        var window = null, updates = 0, lastPosition = null;
        var stats = ["Happiness", "Energy", "Hunger need", "Thirst need", "Toilet need", "Nausea", "Cash"];
        function value(number) { return typeof number === "number" && isFinite(number) ? String(Math.round(number)) : "Unknown"; }
        function refresh() {
            if (!window) return;
            var g = gameMap.getEntity(id), present = g && g.type === "guest";
            var view = window.findWidget("guest-info-view");
            window.findWidget("guest-info-name").text = present
                ? String(g.name || "Guest " + id).replace(/\{[^}]*\}|[\x00-\x1f\x7f]/g, " ") : "Guest is no longer available.";
            var amounts = present ? [g.happiness, g.energy, 255 - g.hunger, 255 - g.thirst, g.toilet, g.nausea, g.cash] : [];
            for (var i = 0; i < stats.length; i++) {
                var text = value(amounts[i]);
                if (i === 6 && typeof amounts[i] === "number" && isFinite(amounts[i])) {
                    text = (amounts[i] / 10).toFixed(2);
                    if (typeof context !== "undefined" && typeof context.formatString === "function")
                        text = context.formatString("{CURRENCY2DP}", amounts[i]);
                }
                window.findWidget("guest-info-stat-" + i).text = stats[i] + ": " + text;
            }
            window.findWidget("guest-info-state").text = present ? "State: "
                + (g.getFlag("leavingPark") ? "Leaving park" : String(g.animation || "Unknown").replace(/_/g, " ")) : "State: Unavailable";
            window.findWidget("guest-info-intensity").text = "Preferred intensity: "
                + (present ? value(g.minIntensity) + " - " + value(g.maxIntensity) : "Unknown");
            var located = present && isFinite(g.x) && isFinite(g.y) && isFinite(g.z) && g.x >= 0 && g.y >= 0
                && g.x < gameMap.size.x * 32 && g.y < gameMap.size.y * 32;
            view.isVisible = !!located;
            if (!located) lastPosition = null;
            // Keep reading guest state when coordinates are unavailable, and follow only valid positions in the viewport.
            if (located && view.viewport && (!lastPosition || lastPosition.x !== g.x || lastPosition.y !== g.y || lastPosition.z !== g.z)) {
                lastPosition = { x: g.x, y: g.y, z: g.z }; view.viewport.moveTo(lastPosition);
            }
        }
        var widgets = [{ type: "label", name: "guest-info-name", x: 12, y: 26, width: 356, height: 14, text: "" },
            { type: "viewport", name: "guest-info-view", x: 12, y: 46, width: 148, height: 156 },
            { type: "label", name: "guest-info-state", x: 12, y: 210, width: 356, height: 14, text: "" },
            { type: "label", name: "guest-info-intensity", x: 12, y: 230, width: 356, height: 14, text: "" }];
        for (var i = 0; i < stats.length; i++) widgets.push({ type: "label", name: "guest-info-stat-" + i,
            x: 170, y: 46 + i * 22, width: 198, height: 14, text: "",
            tooltip: i === 1 ? "Lower means more tired." : i < 6 ? "Value from 0 to 255." : "Money the guest can spend." });
        window = ui.openWindow({ classification: "sign-guidance-guest", title: "Guest Information", width: 380, height: 256,
            widgets: widgets, onUpdate: function () { if (++updates % 10 === 0) refresh(); }, onClose: function () { window = null; } });
        refresh();
    }

    // Activity controls open information or locate signs without changing tracking flags, destinations, or guest stats.
    function openSignActivity(controller, gameMap) {
        if (typeof ui === "undefined") return;
        var existing = ui.getWindow("sign-guidance-signs");
        if (existing) { existing.bringToFront(); return; }
        var width = Math.min(760, Math.max(440, (ui.width || 776) - 16));
        var height = Math.min(360, Math.max(240, (ui.height || 400) - 48));
        var window = null, rows = [], selectedId = null, revision = -1, updates = 0;
        function plain(text) { return String(text || "").replace(/\{[^}]*\}|[\x00-\x1f\x7f]/g, " "); }
        function selected() { for (var i = 0; i < rows.length; i++) if (rows[i].id === selectedId) return rows[i]; return null; }
        function guest(entry) {
            if (!entry || entry.reason === "guest_removed" || typeof gameMap.getEntity !== "function") return null;
            var g = gameMap.getEntity(entry.guest);
            return g && g.type === "guest" ? g : null;
        }
        function details() {
            if (!window) return;
            var entry = selected(), objectText = "Select a row to inspect it.";
            if (entry) objectText = "Object: " + (entry.objects.length ? (entry.objectRefs || entry.objects.map(function (index) {
                return { type: "banner", index: index };
            })).map(function (ref) {
                var object = null;
                if (typeof objectManager !== "undefined") {
                    try { object = objectManager.getObject(ref.type, ref.index); } catch (error) {}
                }
                return object ? object.identifier + " [" + object.type + "]" : ref.type + " #" + ref.index;
            }).join(", ") : "banner");
            var reason = window.findWidget("activity-reason"), object = window.findWidget("activity-object");
            reason.text = entry ? "Status: " + entry.status + (entry.reason ? " - " + plain(entry.reason).replace(/_/g, " ") : "")
                : "Shows the latest 64 sign visits.";
            if (entry && typeof entry.walked === "number") reason.text += " | Walked: " + entry.walked + "/" + entry.maxWalk;
            reason.tooltip = reason.text;
            object.text = plain(objectText); object.tooltip = objectText;
            var discovery = window.findWidget("activity-discovery");
            discovery.text = entry && typeof entry.matchedTargets === "string" ? "Found: " + entry.matchedTargets
                + " | Usable: " + entry.usableTargets : "Steps count walking. Arrived means near the entrance.";
            discovery.tooltip = discovery.text;
            window.findWidget("activity-guest").isDisabled = !guest(entry);
            window.findWidget("activity-sign").isDisabled = !entry;
        }
        function refresh(force) {
            if (!window) return;
            var state = controller.signActivity(false), t = state.totals;
            window.findWidget("activity-summary").text = (controller.isEnabled() ? "Enabled" : "Disabled")
                + " | Pending: " + state.pending + " | Active: " + state.active + " | Guided trips: " + t.guided;
            window.findWidget("activity-counts").text = "Turns: " + t.turns + " | Steps: " + t.steps
                + " | Arrived: " + t.arrived + " | Stopped: " + t.stopped + " | Skipped: " + t.skipped;
            if (force || revision !== state.revision) {
                revision = state.revision; rows = controller.signActivity().recent;
                var list = window.findWidget("activity-list");
                list.items = rows.map(function (e) { return [e.status, plain(e.guestName), plain(e.text),
                    plain(e.destination) || "-", String(e.steps), String(e.turns)]; });
                var index = -1;
                for (var i = 0; i < rows.length; i++) if (rows[i].id === selectedId) index = i;
                list.selectedCell = index < 0 ? null : { row: index, column: 0 };
                if (index < 0) selectedId = null;
            }
            details();
        }
        var flexible = Math.floor((width - 300) / 3);
        window = ui.openWindow({ classification: "sign-guidance-signs", title: "Sign Activity",
            width: width, height: height, widgets: [
                { type: "label", name: "activity-summary", x: 12, y: 26, width: width - 24, height: 14, text: "" },
                { type: "label", name: "activity-counts", x: 12, y: 42, width: width - 24, height: 14, text: "" },
                { type: "listview", name: "activity-list", x: 12, y: 62, width: width - 24, height: height - 162,
                    showColumnHeaders: true, isStriped: true, canSelect: true, scrollbars: "both",
                    columns: [{ header: "Status", width: 72 }, { header: "Guest", width: flexible },
                        { header: "Sign", width: flexible }, { header: "Destination", width: flexible + 30 },
                        { header: "Steps", width: 42 }, { header: "Turns", width: 42 }], items: [],
                    onClick: function (row) { if (rows[row]) { selectedId = rows[row].id; details(); } } },
                { type: "label", name: "activity-reason", x: 12, y: height - 94, width: width - 24, height: 14, text: "" },
                { type: "label", name: "activity-object", x: 12, y: height - 78, width: width - 24, height: 14, text: "" },
                { type: "label", name: "activity-discovery", x: 12, y: height - 62, width: width - 24, height: 14,
                    text: "Steps count walking. Arrived means near the entrance." },
                { type: "button", name: "activity-guest", x: 12, y: height - 36, width: 116, height: 22, text: "Guest Info",
                    tooltip: "Shows this guest's current needs.",
                    isDisabled: true, onClick: function () { var g = guest(selected());
                        if (g) openGuestInfo(gameMap, g.id); } },
                { type: "button", name: "activity-sign", x: 136, y: height - 36, width: 116, height: 22, text: "Locate Sign",
                    isDisabled: true, onClick: function () { var e = selected();
                        if (e && ui.mainViewport) ui.mainViewport.scrollTo({ x: e.position.x * 32 + 16,
                            y: e.position.y * 32 + 16, z: e.position.z }); } }
            ], onUpdate: function () { if (++updates % 10 === 0) refresh(false); },
            onClose: function () { window = null; } });
        refresh(true);
    }

    // Distinguish the numeric value being edited from the valid value saved to settings.
    function openGuidanceOptions(controller, onChange) {
        if (typeof ui === "undefined") return;
        var existing = ui.getWindow("sign-guidance-options");
        if (existing) { existing.bringToFront(); return; }
        var window = null, widgets = [], settingsRevision = -1;
        function canEdit() { return !controller.canEdit || controller.canEdit(); }
        function status() { return canEdit() ? controller.settingsStatus ? controller.settingsStatus() : "Saved automatically."
            : "Only the host can change these settings."; }
        function refresh() {
            if (!window) return;
            GUIDANCE_OPTIONS.forEach(function (d) {
                window.findWidget("option-" + d.key).text = String(controller.option(d.key));
            });
            window.findWidget("options-status").text = status();
            if (onChange) onChange();
        }
        GUIDANCE_OPTIONS.forEach(function (d, index) {
            var y = 28 + index * 30, suffix = d.key === "walkLimit" ? "tiles" : "%", correcting = false;
            function adjust(amount) {
                if (!window) return;
                controller.setOption(d.key, controller.option(d.key) + amount); refresh();
            }
            widgets.push({ type: "label", x: 12, y: y + 4, width: 266, height: 14, text: d.label, tooltip: d.help });
            widgets.push({ type: "textbox", name: "option-" + d.key, x: 286, y: y + 2, width: 70, height: 16,
                text: String(controller.option(d.key)), maxLength: 3, tooltip: d.help, isDisabled: !canEdit(),
                onChange: function (text) {
                    if (!window || !canEdit() || correcting) return;
                    var value = /^[0-9]+$/.test(text) ? Number(text) : NaN;
                    if (!isFinite(value) || value < d.min) {
                        window.findWidget("options-status").text = "Enter a number from " + d.min + " to " + d.max + ".";
                        return;
                    }
                    // Clamp both displayed text and the native editing buffer so oversized values cannot remain while typing.
                    if (value > d.max) {
                        value = d.max;
                        var editor = window.findWidget("option-" + d.key), limit = editor.maxLength;
                        correcting = true;
                        try {
                            editor.text = String(value);
                            if (typeof editor.focus === "function") {
                                // Include space for the terminator, as the native click handler does, to keep all three digits editable.
                                editor.maxLength = limit + 1; editor.focus(); editor.caret = editor.text.length;
                            }
                        } finally { editor.maxLength = limit; correcting = false; }
                    }
                    controller.setOption(d.key, value);
                    window.findWidget("options-status").text = status();
                    if (onChange) onChange();
                } });
            widgets.push({ type: "label", x: 360, y: y + 4, width: 36, height: 14, text: suffix });
            widgets.push({ type: "button", name: "option-" + d.key + "-minus", x: 402, y: y, width: 24, height: 20,
                text: "-", tooltip: "Lower the value.", isDisabled: !canEdit(), onClick: function () { adjust(-1); } });
            widgets.push({ type: "button", name: "option-" + d.key + "-plus", x: 432, y: y, width: 24, height: 20,
                text: "+", tooltip: "Raise the value.", isDisabled: !canEdit(), onClick: function () { adjust(1); } });
        });
        widgets.push({ type: "label", x: 12, y: 242, width: 444, height: 14, text: "Urgent needs always get 100% guidance." });
        widgets.push({ type: "label", x: 12, y: 260, width: 444, height: 14, text: "New trips use these settings." });
        widgets.push({ type: "label", name: "options-status", x: 12, y: 280, width: 444, height: 14,
            text: status() });
        widgets.push({ type: "button", name: "options-reset", x: 12, y: 304, width: 116, height: 20,
            text: "Reset defaults", tooltip: "Restore the original chances and distance.", isDisabled: !canEdit(),
            onClick: function () { if (window) { controller.resetOptions(); refresh(); } } });
        window = ui.openWindow({ classification: "sign-guidance-options", title: "Guidance Settings",
            width: 468, height: 336, widgets: widgets,
            onUpdate: function () {
                if (window && window.findWidget("options-status").text.indexOf("Enter a number") !== 0)
                    window.findWidget("options-status").text = status();
                if (!canEdit() && controller.settingsRevision && settingsRevision !== controller.settingsRevision()) {
                    settingsRevision = controller.settingsRevision(); refresh();
                }
            }, onClose: function () { window = null; } });
    }

    function main() {
        var controller = createNetworkController(map, context);
        var groupIcons = null;
        context.subscribe("interval.tick", controller.tick);
        context.subscribe("action.execute", controller.handleAction);
        context.subscribe("map.change", controller.changeMap);
        if (controller.joined) context.subscribe("network.join", controller.joined);

        // Show as many text rows as needed and save each row's four destination groups immediately.
        if (typeof ui !== "undefined") ui.registerMenuItem("Sign Guidance", function () {
            var existing = ui.getWindow("sign-guidance");
            if (existing) { existing.bringToFront(); return; }
            if (!groupIcons) groupIcons = createGroupIcons(context, ui.imageManager);
            var width = Math.min(838, Math.max(510, (ui.width || 854) - 16));
            var textX = 72, textWidth = Math.floor((width - 96) * 190 / 738), groupX = textX + textWidth + 8;
            var groupStep = Math.floor((width - 12 - groupX) / 4);
            var visibleRows = visibleBannerRows(controller.bannerRows()), rowStep = 34, settingsWindow = null, settingsOpen = true;
            var activityUpdates = 0, groupWindow = null, groupTarget = null, iconSelections = Object.create(null);
            var syncedRevision = -1;
            function canEdit() { return !controller.canEdit || controller.canEdit(); }
            function refreshActivity() {
                if (!settingsWindow || !settingsOpen) return;
                var t = controller.signActivity(false).totals;
                settingsWindow.findWidget("sign-help").text = "Guides guests up to " + controller.option("walkLimit")
                    + " tiles | Guided: " + t.guided + " | Arrived: " + t.arrived + (canEdit() ? "" : " | Host settings");
                var scan = controller.scanState && controller.scanState();
                if (scan && scan.indexing) settingsWindow.findWidget("sign-help").text = "Guides guests up to "
                    + controller.option("walkLimit") + " tiles | Finding signs: " + Math.floor(scan.scanned * 100 / scan.total) + "%";
            }
            function closeGroupList() {
                groupWindow = null; groupTarget = null;
                if (typeof ui.closeWindows === "function") ui.closeWindows("sign-guidance-groups");
            }
            // Resize rows without reopening the window so active input and saved values are preserved.
            function refreshRows(editingRow) {
                if (!settingsWindow || !settingsOpen) return;
                var rows = controller.bannerRows();
                var editor = editingRow === undefined ? null : settingsWindow.findWidget("sign-text-" + editingRow);
                var caret = editor && typeof editor.caret === "number" ? editor.caret : null;
                visibleRows = Math.max(visibleBannerRows(rows), editingRow === undefined ? 3 : editingRow + 1);
                var height = 104 + visibleRows * rowStep, resized = settingsWindow.height !== height;
                if (resized) settingsWindow.height = height;
                if (typeof ui.height === "number" && typeof settingsWindow.y === "number")
                    settingsWindow.y = Math.min(settingsWindow.y, Math.max(28, ui.height - settingsWindow.height - 8));
                settingsWindow.findWidget("sign-help").y = 78 + visibleRows * rowStep;
                for (var row = 0; row < 10; row++) {
                    settingsWindow.findWidget("sign-row-label-" + row).isVisible = row < visibleRows;
                    settingsWindow.findWidget("sign-text-" + row).isVisible = row < visibleRows;
                    for (var slot = 0; slot < 4; slot++) {
                        var name = "sign-group-" + row + "-" + slot, index = SIGN_GROUPS.indexOf(rows[row].groups[slot]);
                        var button = settingsWindow.findWidget(name), icon = settingsWindow.findWidget(name + "-icon");
                        button.isVisible = row < visibleRows;
                        button.text = SIGN_GROUP_LABELS[index];
                        // Destination buttons display the current choice without remaining pressed.
                        button.isPressed = false;
                        button.tooltip = SIGN_GROUP_HELP[index];
                        icon.tooltip = SIGN_GROUP_LABELS[index];
                        icon.isVisible = row < visibleRows && groupIcons[index].image !== null;
                        iconSelections[name] = index;
                    }
                }
                // Preserve the caret when resizing; do not recreate the editing session if the window size is unchanged.
                if (resized && editor && typeof editor.focus === "function") {
                    editor.focus(); if (caret !== null) editor.caret = caret;
                }
            }
            // Use nonoverlapping icons in the picker and update only the selected row and destination slot.
            function chooseGroup(row, slot, index) {
                if (!settingsOpen) return;
                controller.setBannerGroup(row, slot, SIGN_GROUPS[index]);
                refreshRows();
                refreshGroupSelection();
            }
            // Refresh every pressed state while the picker stays open so old selections do not remain highlighted.
            function refreshGroupSelection() {
                if (!groupWindow || !groupTarget || !settingsOpen) return;
                var selected = SIGN_GROUPS.indexOf(controller.bannerRows()[groupTarget.row].groups[groupTarget.slot]);
                for (var i = 0; i < SIGN_GROUPS.length; i++) {
                    var name = "group-choice-" + i, pressed = i === selected;
                    var button = groupWindow.findWidget(name);
                    if (button.isPressed !== pressed) button.isPressed = pressed;
                }
            }
            function choiceWidgets(name, x, y, choiceWidth, index, onClick, visible, pressed) {
                iconSelections[name] = index;
                // Draw relative to the fixed icon cell, since dirty repaint dimensions vary between draws.
                var icon = { type: "custom", name: name + "-icon", x: x + 1, y: y, width: 32, height: 34,
                    tooltip: SIGN_GROUP_LABELS[index], isVisible: visible && groupIcons[index].image !== null,
                    onDraw: function (g) {
                        var image = groupIcons[iconSelections[name]].image;
                        if (image === null) return;
                        var info = g.getImage(image);
                        var dx = info ? Math.floor((32 - info.width) / 2) - info.offset.x : 0;
                        var dy = info ? Math.floor((34 - info.height) / 2) - info.offset.y : 0;
                        g.image(image, dx, dy);
                    } };
                return [icon, { type: "button", name: name, x: x + 34, y: y, width: choiceWidth - 34, height: 34,
                    text: SIGN_GROUP_LABELS[index], tooltip: SIGN_GROUP_HELP[index],
                    onClick: onClick, isVisible: visible, isPressed: !!pressed, isDisabled: !canEdit() }];
            }
            function showGroups(row, slot) {
                closeGroupList();
                groupTarget = { row: row, slot: slot };
                var choices = [];
                SIGN_GROUPS.forEach(function (group, index) {
                    var options = choiceWidgets("group-choice-" + index, 8 + (index % 2) * 196,
                        26 + Math.floor(index / 2) * 36, 192, index,
                        function () { chooseGroup(row, slot, index); }, true, false);
                    choices = choices.concat(options);
                });
                groupWindow = ui.openWindow({ classification: "sign-guidance-groups", title: "Select Destination",
                    width: 404, height: 34 + Math.ceil(SIGN_GROUPS.length / 2) * 36, widgets: choices,
                    onUpdate: refreshGroupSelection, onClose: function () { groupWindow = null; groupTarget = null; } });
                refreshGroupSelection();
            }
            var widgets = [{ type: "checkbox", name: "enabled", x: 12, y: 26, width: 180, height: 14,
                text: "Enable Sign Guidance", tooltip: "Signs guide guests to places they need.",
                isChecked: controller.isEnabled(), isDisabled: !canEdit(), onChange: controller.setEnabled },
                { type: "button", name: "sign-range", x: width - 298, y: 24, width: 90, height: 18,
                    text: "Show Range", tooltip: "Shows where signs affect guests.",
                    onClick: function () { openSignRange(map); } },
                { type: "button", name: "sign-activity", x: width - 204, y: 24, width: 100, height: 18,
                    text: "Sign Activity", tooltip: "Shows which guests followed signs.",
                    onClick: function () { openSignActivity(controller, map); } },
                { type: "button", name: "sign-options", x: width - 100, y: 24, width: 88, height: 18,
                    text: "Settings", tooltip: "Changes the chance and distance of guidance.",
                    onClick: function () { openGuidanceOptions(controller, refreshActivity); } },
                { type: "label", x: textX, y: 47, width: textWidth, height: 14, text: "Sign text" },
                { type: "label", x: groupX, y: 47, width: groupStep * 4 - 4, height: 14, text: "Destinations" },
                { type: "label", name: "sign-help", x: 12, y: 78 + visibleRows * rowStep, width: width - 24, height: 14,
                    text: "", tooltip: "Urgent needs come first. Shortest walk wins ties." }];
            function groupChoice(row, slot, group) {
                return choiceWidgets("sign-group-" + row + "-" + slot, groupX + slot * groupStep,
                    68 + row * rowStep, groupStep - 4, SIGN_GROUPS.indexOf(group),
                    function () { showGroups(row, slot); }, row < visibleRows, false);
            }
            controller.bannerRows().forEach(function (row, index) {
                // Place group numbers vertically beside the text fields instead of above the destination columns.
                widgets.push({ type: "label", name: "sign-row-label-" + index, x: 12, y: 78 + index * rowStep,
                    width: 54, height: 14, text: "Group " + (index + 1), isVisible: index < visibleRows });
                // Keep row spacing but use native textbox height so the blinking underscore stays inside the input field.
                widgets.push({ type: "textbox", name: "sign-text-" + index, x: textX, y: 77 + index * rowStep,
                    width: textWidth, height: 16, text: row.text, maxLength: 160, isVisible: index < visibleRows,
                    isDisabled: !canEdit(),
                    tooltip: "Use the same text on your sign. Saves as you type.",
                    onChange: function (text) { controller.setBannerText(index, text); refreshRows(index); } });
                for (var slot = 0; slot < 4; slot++) widgets = widgets.concat(groupChoice(index, slot, row.groups[slot]));
            });
            settingsWindow = ui.openWindow({ classification: "sign-guidance", title: "Sign Guidance",
                width: width, height: 104 + visibleRows * rowStep, widgets: widgets,
                onUpdate: function () {
                    if (++activityUpdates % 10 !== 0) return;
                    refreshActivity();
                    if (controller.settingsRevision && syncedRevision !== controller.settingsRevision()) {
                        syncedRevision = controller.settingsRevision();
                        controller.bannerRows().forEach(function (row, i) {
                            var editor = settingsWindow.findWidget("sign-text-" + i);
                            if (editor.text !== row.text) editor.text = row.text;
                        });
                        settingsWindow.findWidget("enabled").isChecked = controller.isEnabled(); refreshRows();
                    }
                },
                onClose: function () { settingsOpen = false; closeGroupList(); } });
            refreshActivity();
        });
    }
    return { create: create, createGuidance: createGuidance, createBannerRules: createBannerRules,
        createMovementControl: createMovementControl, createNetworkController: createNetworkController, createSignWatch: createSignWatch,
        createGroupIcons: createGroupIcons, signAreaTiles: signAreaTiles, openSignRange: openSignRange,
        openSignActivity: openSignActivity, main: main, version: VERSION };
})();
registerPlugin({ name: "Sign Guidance", version: "0.2.5", authors: ["UsurperG"], type: "remote",
    licence: "GPL-3.0-only", targetApiVersion: 124, main: SignGuidance.main });
