Events.on(ClientLoadEvent, () => {
    const duo = Blocks.duo;

    // Ставим расход 5 единиц магазина за выстрел, чтобы карбид тратил ровно 5 предметов за залп
    duo.ammoPerShot = 5;
    duo.maxAmmo = 70;

    function cloneTurretAmmo(turret, item) {
        if (turret && turret.ammoTypes && turret.ammoTypes.containsKey(item)) {
            return turret.ammoTypes.get(item).copy();
        }
        const fallback = new BasicBulletType(3, 15);
        fallback.lifetime = 60;
        return fallback;
    }

    // 1. Медь и Графит остаются стоковыми (их ammoMultiplier умножим на 5 в конце)

    // 2. Свинец — как Рассеиватель (Scatter) на свинце, урон по области 4
    const leadBullet = cloneTurretAmmo(Blocks.scatter, Items.lead);
    leadBullet.splashDamage = 4;
    duo.ammoTypes.put(Items.lead, leadBullet);

    // 3. Метастекло — как Циклон на метастекле, скорострельность +40% от базовой Дуо
    const metaglassBullet = cloneTurretAmmo(Blocks.cyclone, Items.metaglass);
    metaglassBullet.reloadMultiplier = 1.4;
    duo.ammoTypes.put(Items.metaglass, metaglassBullet);

    // 4. Песок — веер из 4 пуль Разброса (Disperse) на графите, но на 50% меньше урона
    const sandBase = cloneTurretAmmo(Blocks.disperse, Items.graphite);
    sandBase.damage *= 0.5;
    sandBase.splashDamage *= 0.5;
    sandBase.frontColor = Items.sand.color.cpy().lerp(Color.white, 0.3);
    sandBase.backColor = Items.sand.color;
    sandBase.trailColor = Items.sand.color;
    sandBase.inaccuracy = 6;
    sandBase.spawnBullets = new Seq();

    const sandBullet = sandBase.copy();
    sandBullet.spawnBullets = new Seq();
    sandBullet.spawnBullets.addAll(sandBase, sandBase, sandBase);
    duo.ammoTypes.put(Items.sand, sandBullet);

    // 5. Уголь — пиротит от Града (Hail), урон 10 и половина времени горения
    const coalBullet = cloneTurretAmmo(Blocks.hail, Items.pyratite);
    coalBullet.splashDamage = 10;
    coalBullet.status = StatusEffects.burning;
    coalBullet.statusDuration *= 0.5;
    duo.ammoTypes.put(Items.coal, coalBullet);

    // 6. Титан — как Медь, но 25 урона и -20% скорострельности
    const titaniumBullet = cloneTurretAmmo(Blocks.duo, Items.copper);
    titaniumBullet.damage = 25;
    titaniumBullet.reloadMultiplier *= 0.8;
    titaniumBullet.frontColor = Items.titanium.color.cpy().lerp(Color.white, 0.3);
    titaniumBullet.backColor = Items.titanium.color;
    duo.ammoTypes.put(Items.titanium, titaniumBullet);

    // 7. Торий — 1 пуля Спектра на тории, урон 45, скорострельность -30%
    const thoriumBullet = cloneTurretAmmo(Blocks.spectre, Items.thorium);
    thoriumBullet.damage = 45;
    thoriumBullet.reloadMultiplier *= 0.7;
    duo.ammoTypes.put(Items.thorium, thoriumBullet);

    // 8. Пластан — заряд турели Рябь (Ripple) на пластане, но с уроном 15
    const plastaniumBullet = cloneTurretAmmo(Blocks.ripple, Items.plastanium);
    plastaniumBullet.damage = 15;
    plastaniumBullet.splashDamage = 15;
    duo.ammoTypes.put(Items.plastanium, plastaniumBullet);

    // 9. Оксид — 1 пуля турели Титан (Эрекир) на оксиде, урон 20 и радиус -7 клеток
    const oxideBullet = cloneTurretAmmo(Blocks.titan, Items.oxide);
    oxideBullet.splashDamage = 20;
    oxideBullet.splashDamageRadius = Math.max(8, oxideBullet.splashDamageRadius - 7 * Vars.tilesize);
    duo.ammoTypes.put(Items.oxide, oxideBullet);

    // 10. Бериллий (урон 14) и Вольфрам (урон 30) — выстрелы турели Прорыв (Breach)
    const berylliumBullet = cloneTurretAmmo(Blocks.breach, Items.beryllium);
    berylliumBullet.damage = 14;
    duo.ammoTypes.put(Items.beryllium, berylliumBullet);

    const tungstenBullet = cloneTurretAmmo(Blocks.breach, Items.tungsten);
    tungstenBullet.damage = 30;
    duo.ammoTypes.put(Items.tungsten, tungstenBullet);

    // 11. Фазовая ткань — розовый снаряд Наванакса, -70% скорострельности, расход 1 за выстрел
    let navanaxBullet = null;
    if (UnitTypes.navanax && UnitTypes.navanax.weapons.size > 0) {
        UnitTypes.navanax.weapons.each(w => {
            if (w.bullet && w.bullet.damage > 0 && !navanaxBullet) {
                navanaxBullet = w.bullet.copy();
            }
        });
    }
    if (!navanaxBullet) {
        navanaxBullet = new EmpBulletType();
        navanaxBullet.damage = 70;
        navanaxBullet.speed = 4;
        navanaxBullet.lifetime = 60;
    }
    navanaxBullet.reloadMultiplier = 0.3;
    navanaxBullet.ammoMultiplier = 1; // В конце умножится на 5 = ровно 1 фазовая ткань на выстрел
    navanaxBullet.frontColor = Color.valueOf("ff88dd");
    navanaxBullet.backColor = Color.valueOf("e555b5");
    navanaxBullet.trailColor = Color.valueOf("e555b5");
    duo.ammoTypes.put(Items.phaseFabric, navanaxBullet);

    // 12. Кинетический сплав — снаряд Циклона, прямой урон 30, скорострельность -40%
    const surgeBullet = cloneTurretAmmo(Blocks.cyclone, Items.surgeAlloy);
    surgeBullet.damage = 30;
    surgeBullet.reloadMultiplier *= 0.6;
    duo.ammoTypes.put(Items.surgeAlloy, surgeBullet);

    // 13. Взрывчатка — 1 снаряд Роевика (Swarmer) на взрывчатке
    duo.ammoTypes.put(Items.blastCompound, cloneTurretAmmo(Blocks.swarmer, Items.blastCompound));

    // 14. Пиротит — снаряд Града (Hail) на пиротите, урон 15
    const pyratiteBullet = cloneTurretAmmo(Blocks.hail, Items.pyratite);
    pyratiteBullet.splashDamage = 15;
    duo.ammoTypes.put(Items.pyratite, pyratiteBullet);

    // 15. Карбид — снаряд Циклона без молний + 6 выстрелов Знамения, расход 5 предметов на 1 выстрел, скорострельность 5%
    const carbideBullet = cloneTurretAmmo(Blocks.cyclone, Items.surgeAlloy);
    carbideBullet.lightning = 0;
    carbideBullet.ammoMultiplier = 1; // 1 карбид = 1 ед. магазина; при ammoPerShot = 5 тратится ровно 5 карбида за выстрел
    carbideBullet.reloadMultiplier = 0.05;
    carbideBullet.frontColor = Color.valueOf("ab8ec5");
    carbideBullet.backColor = Color.valueOf("765b8e");
    
    if (Blocks.foreshadow && Blocks.foreshadow.ammoTypes.containsKey(Items.surgeAlloy)) {
        const foreshadowShot = Blocks.foreshadow.ammoTypes.get(Items.surgeAlloy).copy();
        foreshadowShot.lifetime = 25;
        carbideBullet.fragBullets = 6;
        carbideBullet.fragBullet = foreshadowShot;
        carbideBullet.fragRandomSpread = 360;
    }
    duo.ammoTypes.put(Items.carbide, carbideBullet);

    // 16. Все остальные ресурсы (включая металлолом и модовые) — цветные базовые снаряды
    Vars.content.items().each(item => {
        if (!duo.ammoTypes.containsKey(item)) {
            const bullet = new BasicBulletType(2.5, 9);
            bullet.width = 7;
            bullet.height = 9;
            bullet.lifetime = 60;
            bullet.shootEffect = Fx.shootSmall;
            bullet.smokeEffect = Fx.shootSmallSmoke;
            bullet.ammoMultiplier = 2;

            bullet.frontColor = item.color.cpy().lerp(Color.white, 0.3);
            bullet.backColor = item.color;
            bullet.trailColor = item.color;
            bullet.trailWidth = 1.5;
            bullet.trailLength = 5;

            duo.ammoTypes.put(item, bullet);
        }
    });

    // Масштабируем ammoMultiplier на 5 для всех патронов, КРОМЕ карбида, чтобы сохранить их прежний расход при ammoPerShot = 5
    duo.ammoTypes.each((item, bullet) => {
        if (item !== Items.carbide) {
            bullet.ammoMultiplier *= 5;
        }
        bullet.load();
        if (bullet.fragBullet) {
            bullet.fragBullet.load();
        }
        if (bullet.spawnBullets) {
            bullet.spawnBullets.each(sb => {
                sb.load();
                if (sb.fragBullet) sb.fragBullet.load();
            });
        }
    });

    duo.setStats();
});
