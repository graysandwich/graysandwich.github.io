
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');





function loop() {
    let timeChange = (Date.now() - lastTime) / 1000
    lastTime = Date.now();
    accumulator += timeChange;
    accumulator = Math.min(accumulator, frameRate * 4);
    //console.log(accumulator);
    while (accumulator > frameRate) {

        GameLogic();
        accumulator -= frameRate;

    }
    if (page == "gamePage") {
        requestAnimationFrame(loop);
    }
}
function GameLogic() {

    if (gameOver == false) {
        Actions();

    }
    Draw();
    //console.log(enemyBullets.length);


}
function Draw() {
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let cameraX = 0;
    let cameraY = 0;

    cameraX = (canvas.width / 2) - player.x;
    cameraY = (canvas.height / 2) - player.y;

    ctx.translate(cameraX, cameraY);
    if (player.statusEffects.timeStop > 0) {
        ctx.drawImage(timeWarpBackground, mapBorders.leftBorder-50, mapBorders.topBorder-50, mapBorders.rightBorder -mapBorders.leftBorder+ 100, mapBorders.bottomBorder-mapBorders.topBorder + 100);
    }
    else if(gameState.chosenDisaster==5 && gameState.nextDisaster>200){
        ctx.save();
        ctx.fillStyle="#a3daff";
        ctx.fillRect(mapBorders.leftBorder-50, mapBorders.topBorder-50, mapBorders.rightBorder-mapBorders.leftBorder+100, mapBorders.bottomBorder-mapBorders.topBorder+100);
        ctx.restore();
    }
    else {
        if(mapType==3){
            ctx.fillStyle='white';
            ctx.fillRect( mapBorders.leftBorder-50, mapBorders.topBorder-50, mapBorders.rightBorder-mapBorders.leftBorder + 100, mapBorders.bottomBorder-mapBorders.topBorder + 100)
        }
        else ctx.drawImage(backgroundImage, mapBorders.leftBorder-50, mapBorders.topBorder-50, mapBorders.rightBorder-mapBorders.leftBorder + 100, mapBorders.bottomBorder-mapBorders.topBorder + 100);
    }


    let mapObjects = gameState.mapObjects || [];
    for (let i = mapObjects.length - 1; i >= 0; i--) {
        switch(mapObjects[i].index){
            case 0:
                if(mapType!=3) drawWall(mapObjects[i]);
                break;
            case 1000:
                ctx.fillRect(mapObjects[i].x-25,mapObjects[i].y-25,50,50);
            default:
                mapObjects[i].draw();
                break;

        }

    }
    for(let i=0;i<rpgStructures.length;i++){
        rpgStructures[i].draw();
    }
    let collectables = gameState.collectables || [];
    for (let i = 0; i < collectables.length; i++) {
        drawCollectable(collectables[i], collectableImages[collectables[i].index]);
    }
    let bullets = gameState.bullets || [];
    drawBullets(bullets)
    drawPlayers([...[player], ...gameState.players]);
    let enemyBullets = gameState.enemyBullets || [];
    drawEnemyBullets(enemyBullets);
    

    let enemies = gameState.enemies || [];
    drawEnemies(enemies);
    let floatingObjects = gameState.floatingObjects || [];
    for (let i = floatingObjects.length - 1; i >= 0; i--) {
        ctx.save();
        if (floatingObjects[i].content == "special") {
            ctx.drawImage(otherImages.spawnerUpgrade, floatingObjects[i].x - floatingObjects[i].width / 2, floatingObjects[i].y - floatingObjects[i].height / 2, floatingObjects[i].width, floatingObjects[i].height);
        }
        else {
            ctx.font = `${30}px Times New Roman`
            ctx.fillStyle = floatingObjects[i].color;
            ctx.fillText(floatingObjects[i].content, floatingObjects[i].x, floatingObjects[i].y);
        }


        ctx.restore();
    }

    ctx.restore();
    let barSlot = 0;
    for (let i = 0; i < enemies.length; i++) {
        if (enemies[i].isBoss) {
            let state = bossBarState.get(enemies[i].id);
            const desiredLength = enemies[i].maxHealth > 0
                ? (enemies[i].health / enemies[i].maxHealth) * 600
                : 0;

            if (!state) {
                state = { currentLength: desiredLength };
                bossBarState.set(enemies[i].id, state);
            }
            if (desiredLength < state.currentLength) {
                state.currentLength -= 8;
                if (state.currentLength < desiredLength) state.currentLength = desiredLength;
            }
            else if (desiredLength > state.currentLength) {
                state.currentLength += 8;
                if (state.currentLength > desiredLength) state.currentLength = desiredLength;
            }

            const barY = 50 + barSlot * 75;
            barSlot++;

            ctx.fillStyle = "red";
            ctx.fillRect(canvas.width/2-300, barY, 600, 30);
            ctx.fillStyle = "green";
            ctx.fillRect(canvas.width/2-300, barY, state.currentLength, 30);

            ctx.save();
            ctx.font = "40px Black Ops One";
            ctx.fillStyle = "red";
            ctx.textAlign = 'center';
            let title = enemies[i].title || (enemies[i].bossBar && enemies[i].bossBar.title) || "";
            ctx.fillText(title, canvas.width/2, barY - 10);
            ctx.restore();
        }
    }
    drawPlayerInfo(player);
    

    healthBarDesiredLength = (player.health / player.maxHealth) * 400
    if (healthBarDesiredLength < healthBarCurrentLength) {
        if(!gameOver)healthBarCurrentLength -= 8;
        else healthBarCurrentLength-=3;
        if (healthBarCurrentLength < healthBarDesiredLength) {
            healthBarCurrentLength = healthBarDesiredLength;
        }
    }
    else if (healthBarDesiredLength > healthBarCurrentLength) {
        healthBarCurrentLength += 8;
        if (healthBarCurrentLength > healthBarDesiredLength) {
            healthBarCurrentLength = healthBarDesiredLength;
        }
    }
    ctx.fillStyle = "red";
    ctx.fillRect(10, 60, 400, 30);
    if (player.rebirth > 0) ctx.fillStyle = "purple";
    else ctx.fillStyle = "green"
    if(player.maxHealthHalved){
        ctx.fillRect(10, 60, healthBarCurrentLength/2, 30);
    }
    else ctx.fillRect(10, 60, healthBarCurrentLength, 30);
    let width=400/player.maxHealth;
    ctx.fillStyle="darkgreen"
    if(player.rebirth>0)ctx.fillStyle="#50084a"
    let multiplier=1;
    let lineWidth=6;
    if(player.maxHealth>65){
        lineWidth=1;
    }
    else if(player.maxHealth>55){
        lineWidth=2;
    }
    else if(player.maxHealth>45){
        lineWidth=3;
    }
    else if(player.maxHealth>35){
        lineWidth=4;
    }
    else if(player.maxHealth>25){
        lineWidth=5;
    }

    
    if(player.maxHealthHalved){
        width/=2;
        for(let i=0;i<Math.floor(healthBarCurrentLength/width/2);i++){
            if(i==player.maxHealth-1)continue;
            
            ctx.fillRect(10+width+width*i-3, 60, lineWidth, 30);
        }
    }
    else{
        for(let i=0;i<Math.floor(healthBarCurrentLength/width);i++){
            if(i==player.maxHealth-1)continue;
            
            ctx.fillRect(10+width+width*i-3, 60, lineWidth, 30);
        }
        if(player.maxHealth==player.health && !player.maxHealthHalved){
            ctx.fillRect(10+width*player.maxHealth-3,60,lineWidth/2,30)
        }
    }
        ctx.fillRect(10,60,lineWidth/2,30)
    if (player.statusEffects.invincibility > 0) {
        ctx.fillStyle = "white";
        ctx.strokeStyle = "black";
        ctx.lineWidth = 2;
        ctx.fillRect(10, 60, player.statusEffects.invincibility / 300 * 400, 30);
        ctx.strokeRect(10, 60, player.statusEffects.invincibility / 300 * 400, 30);
    }

    levelBarDesiredLength = (player.currentExp / player.nextLevel) * 400
    //console.log(levelBarDesiredLength)
    if (levelBarDesiredLength < levelBarCurrentLength) {
        levelBarCurrentLength -= 8;
        if (levelBarCurrentLength < levelBarDesiredLength) {
            levelBarCurrentLength = levelBarDesiredLength;
        }
    }
    else if (levelBarDesiredLength > levelBarCurrentLength) {
        levelBarCurrentLength += 8;
        if (levelBarCurrentLength > levelBarDesiredLength) {
            levelBarCurrentLength = levelBarDesiredLength;
        }
    }
    ctx.fillStyle = "black";
    ctx.fillRect(10, 100, 400, 30);
    ctx.fillStyle = "yellow"
    if (gameState.currentPage !== "upgradePage") {
        ctx.fillRect(10, 100, levelBarCurrentLength, 30);
    }
    else {
        ctx.fillRect(10, 100, 400, 30);
    }
    if (player.shieldMaxHealth > 0) {
        shieldBarDesiredLength = (player.shieldHealth / player.shieldMaxHealth) * 400
        if (shieldBarDesiredLength < shieldBarCurrentLength) {
            shieldBarCurrentLength -= 8;
            if (shieldBarCurrentLength > shieldBarDesiredLength) {
                shieldBarCurrentLength = shieldBarDesiredLength;
            }
        }
        else if (shieldBarDesiredLength > shieldBarCurrentLength) {
            shieldBarCurrentLength += 8;
            if (shieldBarCurrentLength < shieldBarDesiredLength) {
                shieldBarCurrentLength = shieldBarDesiredLength;
            }
        }
        ctx.fillStyle = "gray"
        ctx.fillRect(10, 60, shieldBarCurrentLength, 30);
    }


    drawWaveText(gameState.waveText);

    //console.log(gameState.currentPage);
}
function SpawnEnemies() {
    if (gamemode == 0 && gameState.currentWave == 1 && gameState.timeElapsed <= 840) {
        return;
    }
    let count=0;
    for(let i=0;i<gameState.enemies.length;i++){
        if(gameState.enemies[i].naturallyGenerating==true){
            count++;
        }
    }
    if(count>=50)return;
    for (let i = 0; i < ENEMYTYPES.length; i++) {
        //console.log(ENEMYTYPES[i].isActive+" "+ENEMYTYPES[i].spawnCooldown)
        if (ENEMYTYPES[i].isActive) {
            ENEMYTYPES[i].spawnCooldown--;
            if (ENEMYTYPES[i].spawnCooldown <= 0) {
                ENEMYTYPES[i].spawnCooldown = Math.random() * ENEMYTYPES[i].randomTimer + ENEMYTYPES[i].baseTimer;
                ENEMYTYPES[i].spawnCooldown /= 1 + Math.min(7200,gameState.timeElapsed) * gameState.SCALE;
                if(gamemode==8){
                    ENEMYTYPES[i].spawnCooldown*=1.5;
                }
                const newEnemy = new ENEMYTYPES[i](ENEMYTYPES[i].speed, ENEMYTYPES[i].health);
                newEnemy.naturallyGenerating=true;
                if(gamemode==9){
                    newEnemy.reloadSpeed*=1.5;
                }
                if (newEnemy.index == 6) {
                    const shield = new EnemyShield(0, 1000, newEnemy);
                    gameState.enemies.push(shield);
                }
                if (newEnemy.index == 23) {
                    const shield = new ForcefieldShield(0, 45);
                    newEnemy.shield=shield;
                    newEnemy.x=shield.x;
                    newEnemy.y=shield.y;
                    gameState.enemies.unshift(shield);
                }
                gameState.enemies.push(newEnemy);
            }
        }
    }

}
function Actions() {
    gameState.boltSpawnTimer--;
    if (enableShrinking) {
        mapBorders.leftBorder = initialLeftBorder + gameState.timeElapsed / 8;
        mapBorders.rightBorder = initialRightBorder - gameState.timeElapsed /8;
        mapBorders.topBorder = initialTopBorder + gameState.timeElapsed / 8;
        mapBorders.bottomBorder = initialBottomBorder - gameState.timeElapsed / 8;
        if (gameState.bossesLeft==0) {
            mapBorders.leftBorder = initialLeftBorder + gameState.timeElapsed / 2.75;
            mapBorders.rightBorder = initialRightBorder - gameState.timeElapsed / 2.75;
            mapBorders.topBorder = initialTopBorder + gameState.timeElapsed / 2.75;
            mapBorders.bottomBorder = initialBottomBorder - gameState.timeElapsed / 2.75;
        }
    }
    player.act(gameState.enemies, gameState.bullets, gameState.floatingObjects, gameState);
    for(let i=gameState.players.length-1;i>=0;i--){
        if(gameState.players[i].health<=0){
            gameState.players.splice(i,1);
        }
        else {
            gameState.players[i].act(gameState.enemies,gameState.bullets,0,gameState);
            if(gameState.players[i].isFriendly!=true){
                gameState.players[i].redTimer--;
            }
        }
    }
    SpawnEnemies();
    let bullets = gameState.bullets;
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].move(gameState.enemies, gameState, [...[player], ...[gameState.players]]);
        bullets[i].special(gameState.enemies, gameState.bullets, gameState.players);
        if (bullets[i].dead) {
            bullets.splice(i, 1);
        }
    }
    if ((player.statusEffects.timeStop > 0 && TimeWarpIcon.version == 1)) {
        return;
    }

    if (!(gamemode == 0 && player.level < 2) && xpBagTimer < 0) {
        xpBagTimer = Math.random() * 200 + 200;
        xpBagTimer /= 1 + gameState.timeElapsed * 0.0003;
        const newCollectable = new XPBag(Math.random() * (2000 - 2000 / 10) + 2000 / 20, Math.random() * (1100 - 1100 / 10) + 1100 / 20);
        if(gamemode==8){
            newCollectable.x+=player.x;
            newCollectable.y+=player.y;
        }
        gameState.collectables.push(newCollectable);
        //console.log(newEnemy.health);
    }
    if (!(gamemode == 0 && player.level < 2) && healthPotionSpawnTimer < 0) {
        healthPotionSpawnTimer = Math.random() * 300 + 450;
        healthPotionSpawnTimer /= 1 + gameState.timeElapsed * 0.0003;
        healthPotionSpawnTimer *= healthPotionSpawnMultiplier;
        const newCollectable = new HealthPotion(Math.random() * (2000 - 2000 / 10) + 2000 / 20, Math.random() * (1100 - 1100 / 10) + 1100 / 20, gameState);
        if(gamemode==8){
            newCollectable.x+=player.x;
            newCollectable.y+=player.y;
        }
        gameState.collectables.push(newCollectable);
        //console.log(newEnemy.health);
    }
    if (!(gamemode == 0 && player.level < 2) && chosenCharacter==7 && gameState.boltSpawnTimer < 0) {
        gameState.boltSpawnTimer = Math.random() * 250 + 250;
        gameState.boltSpawnTimer /= 1 + gameState.timeElapsed * 0.0003;
        const newCollectable = new Bolt(Math.random() * (2000 - 2000 / 10) + 2000 / 20, Math.random() * (1100 - 1100 / 10) + 1100 / 20, gameState);
        if(gamemode==8){
            newCollectable.x+=player.x;
            newCollectable.y+=player.y;
        }
        gameState.collectables.push(newCollectable);
        //console.log(newEnemy.health);
    }
    for (let i = gameState.mapObjects.length - 1; i >= 0; i--) {
        gameState.mapObjects[i].act(gameState, [...[player],...gameState.players]);
        if (gameState.mapObjects[i].dead) {
            gameState.mapObjects.splice(i, 1);
        }
    }
    let enemies = gameState.enemies;
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].dead) {
            if (enemies[i].giveXP) {
                let info={enemy:enemies[i], xp:enemies[i].value};
                player.calculateUpgrades("enemyKilled", info);
                player.GainXP(info.xp);
                if (chosenCharacter == 5 && !enemies[i].isBoss && enemies[i].index<1000) {
                    enemies[i].killCredit.summonQueue.push([enemies[i].speed, enemies[i].maxHealth * 0.5, enemies[i].width, enemies[i].index])
                }
            }
            if (enemies[i].canSiphon == true) {
                if(player.siphon > 0) player.Heal(player.siphon, gameState.floatingObjects)
                player.numKills++;
                if(player.numKills%15==0 && player.overheal>0){
                    player.statusEffects.strength=360;
                }
            }
            if (enemies[i].isBoss) {
                const bossBars = gameState.bossBars;
                const index = enemies[i].bossBar ? bossBars.indexOf(enemies[i].bossBar) : -1;
                if (index !== -1) {
                    bossBars.splice(index, 1);
                    for (let j = index; j < bossBars.length; j++) {
                        bossBars[j].index = j;
                        bossBars[j].y = 50 + 75 * j;
                    }
                }
                gameState.bossesLeft--;
                if (gameState.bossBars.length == 0 && gameState.isBossWave) {
                    console.log(gameState.isBossWave+" before");
                    [gameState.isBossWave, gameState.bossesLeft, gameState.currentWave, gameState.SCALE] = ChangeWave(gameState);
                    console.log(gameState.isBossWave+" after");
                    gameState.timeElapsed = 0;
                }
            }
            enemies.splice(i, 1);
        }
        else{
            if(enemies[i].statusEffects.stun<=0){
                //console.log(enemies[i]);
                enemies[i].special(gameState.enemyBullets, [...[player], ...gameState.players], gameState.enemies, gameState.bullets, gameState.floatingObjects);
                enemies[i].move([...[player], ...gameState.players], gameState, gameState.enemies);
            }
            if(!enemies[i].dead)enemies[i].Cooldowns();
        }
    }
    let enemyBullets = gameState.enemyBullets;
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        enemyBullets[i].move([...[player], ...gameState.players], gameState, gameState.enemies);
        enemyBullets[i].special([...[player], ...gameState.players], gameState.enemyBullets, gameState.enemies)
        if (enemyBullets[i].dead) {
            enemyBullets.splice(i, 1);
        }

    }
    let collectables = gameState.collectables;
    for (let i = collectables.length - 1; i >= 0; i--) {
        collectables[i].act([player], gameState.floatingObjects);
        if (collectables[i].dead) {
            if (collectables[i].index == 0) {
                player.GainXP(collectables[i].value* (1 + player.level * player.level / 5 * 0.15));
            }
            collectables.splice(i, 1);
        }
    }
    let floatingObjects = gameState.floatingObjects;
    for (let i = floatingObjects.length - 1; i >= 0; i--) {
        floatingObjects[i].move();
        if (floatingObjects[i].dead) {
            floatingObjects.splice(i, 1);
        }
    }
    let playerAbilities = gameState.abilityIcons;
    for (let i = playerAbilities.length - 1; i >= 0; i--) {
        playerAbilities[i].timer();
    }
    for(let i=0;i<rpgStructures.length;i++){
        rpgStructures[i].act();
    }
    for(let i=0;i<player.inventory.length;i++){
        player.inventory[i].calculate("framePassed");
    }

    LavaTerrain.timer();
    isLevelling = false;
    if(upgradingEnemy && currentPage=="gamePage"){
        ChangePage("upgradePage", false, player);
    }
    if (currentPage == "gamePage" && player.killedBoss == true) {
        ChangePage("upgradePage", false, player);
    }

    if (player.currentExp >= player.nextLevel && currentPage=="gamePage" && !upgradingEnemy) {
        player.level++;
        if (player.level < 6) {
            player.nextLevel *= 1.4;
        }
        else if (player.playerLevel < 12) {
            player.nextLevel *= 1.25;
        }
        else {
            player.nextLevel *= 1.15;
        }
        if (player.index == 5) {
            player.rebirth++;
        }
        if(player.index==6){
            player.boltCount+=3;
        }

        // if(chosenCharacter==6){
        //     player.rebirth++;
        // }
        //console.log(player.nextLevel+" "+player.level);
        player.currentExp = 0;
        if(player.canHeal)player.health = Math.min(player.health + 5, player.maxHealth);


        // console.log(player.currentExp+" "+player.nextLevel);
        //this.image2.style.width=(player.currentExp/player.nextLevel*400)+"px";
        ChangePage("upgradePage", false, player);

    }
    if (gameOver == false && !(player.statusEffects.speed > 0 && TimeWarpIcon.version == 1)) {
        if (!gameState.isBossWave && gameState.timeElapsed >= gameState.waveTimer && !(gamemode == 0 && TutorialText.canChangeWave == false) && !(gamemode == 6 && currentWave == 11 && gameState.bossBars.length > 0)) {
            [gameState.isBossWave, gameState.bossesLeft, gameState.currentWave, gameState.SCALE] = ChangeWave(gameState);
            gameState.timeElapsed = 0;
        }
        else if (gamemode == 6 && gameState.bossBars.length == 0) {
            [gameState.isBossWave, gameState.bossesLeft, gameState.currentWave, gameState.SCALE] = ChangeWave(gameState);
            gameState.timeElapsed = 0;
        }
        if (newEnemyQueue.length > 0 && gamemode != 0 && currentPage == "gamePage") {
            ChangePage("newEnemyPage");
        }
        xpBagTimer--;
        healthPotionSpawnTimer--;
        if (gameState.timeElapsed < 7200 || gamemode==8 ) {
            gameState.timeElapsed++;
        }
        if (player.health <= 0) {
            EndGame(false);
            player.health = 0;
        }
    }
    if (gamemode == 4) {
        if (gameState.currentWave <= 5 && player.level < gameState.currentWave * 3) {
            player.currentExp += 100000;
        }
        else if (gameState.currentWave > 5 && gameState.currentWave <= 7 && player.level < 5 * 3 + (gameState.currentWave - 5) * 2) {
            player.currentExp += 100000;
        }
        else if (gameState.currentWave > 7 && gameState.currentWave <= 11 && player.level < 5 * 3 + (2) * 2 + (gameState.currentWave - 7)) {
            player.currentExp += 100000;
        }
    }
    if (gamemode == 6) {
        if (player.level < gameState.currentWave * 3 + 1 && gameState.currentWave <= 5) {
            player.currentExp += 100000;
        }
        else if (gameState.currentWave > 5 && player.level < 5 * 3 + 1 + (gameState.currentWave - 5) * 2) {
            player.currentExp += 100000;
        }
    }
    if (gamemode == 0) {
        TutorialText.Update();
    }
    if (gamemode==10){
        checkNaturalDisaster(gameState);
    }
    if(mapType==3){
        mapBorders.topBorder = player.y-550;
        mapBorders.leftBorder = player.x-1000;
        mapBorders.rightBorder = player.x+1000;
        mapBorders.bottomBorder = player.y+550;
    }
}
function drawBullets(bullets){
    for (let i = 0; i < bullets.length; i++) {
        if(typeof window !=="undefined" && bullets[i].isFriendly!=true){
            let object=bullets[i];
            if(bullets[i].index==6 || bullets[i].index==3 || bullets[i].hitboxType==="circle"){
                ctx.strokeStyle = "green";
                ctx.lineWidth = 10;
                ctx.beginPath();
                ctx.arc(object.x, object.y, object.width / 2, 0, Math.PI * 2);
                ctx.stroke();
            }
            else if(bullets[i].index!=5){
                ctx.save();
                ctx.lineWidth = 10;
                ctx.strokeStyle = "green";
                ctx.strokeRect(object.x - object.width / 2, object.y - object.height / 2, object.width, object.height);
                ctx.restore();
            }
            switch(bullets[i].index){
                case 3:
                    if (bullets[i].explodeTimer > 0) {
                        switch(bullets[i].type){
                            case 1:   
                                drawEnemy(bullets[i], otherImages.poisonBombExploded);
                                break;
                            case 2:
                                drawEnemy(bullets[i], enemyBulletImages[26]);
                                break;
                            case 3:
                                drawEnemy(bullets[i], enemyBulletImages[27]);
                                break;
                        }
                    }
                    else {
                        drawBullet(bullets[i], enemyBulletImages[bullets[i].index]);
                    }
                    break;
                case 4:
                    drawBlackHole(bullets[i], enemyBulletImages[bullets[i].index], otherImages.blackHoleBackground);
                    break;
                case 5:
                    drawLaser(bullets[i], bulletImages[2]);
                    break;
                case 18:
                    ctx.save();
                    ctx.filter = "brightness(200%)";
                    drawBullet(bullets[i], enemyBulletImages[bullets[i].index]);
                    ctx.restore();
                    break;
                case 20:
                    ctx.save();
                    if (bullets[i].explodeTimer > 0) {
                        drawBullet(bullets[i], otherImages.enemyExplosion);
                    }
                    else {
                        drawBullet(bullets[i], enemyBulletImages[bullets[i].index]);
                    }
                    ctx.restore();
                    break;
                case 30:
                    
                    ctx.save();
                    ctx.drawImage(otherImages.enemyExplosion, bullets[i].x - bullets[i].width / 2, bullets[i].y - bullets[i].height / 2, bullets[i].width, bullets[i].height);
                    ctx.restore();
                    break;
                default:
                    drawBullet(bullets[i], enemyBulletImages[bullets[i].index]);
                    break;
            }
            ctx.filter="none";
        }
        else{
            switch (bullets[i].index) {
                case 2:
                    drawPlayerLaser(bullets[i], bulletImages[bullets[i].index]);
                    break;
                case 3:
                    if (bullets[i].shootTimer > 0) {
                        drawBullet(bullets[i], bulletImages[bullets[i].index]);
                    }
                    else {
                        drawBullet(bullets[i], otherImages.playerBombExploded);
                    }
                    break;
                case 4:
                    drawBullet(bullets[i], bulletImages[bullets[i].index]);
                    ctx.save();
                    for(let j=0;j<bullets[i].level-1;j++){
                        ctx.globalCompositeOperation = 'multiply';
                        ctx.fillStyle = 'rgba(111, 236, 240, 0.6)';
                        ctx.beginPath();
                        ctx.arc(bullets[i].x, bullets[i].y, bullets[i].width / 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.restore();
                    break;
                case 11:
                    ctx.save();
                    ctx.filter = "brightness(500%)"
                    drawBullet(bullets[i], bulletImages[bullets[i].index]);
                    ctx.restore();
                    break;
                case 12:
                    console.log(bullets[i])
                    drawBullet(bullets[i], bulletImages[bullets[i].index]);
                    break;
                case 13:
                    ctx.save();
                    ctx.filter = "grayscale(100%)";
                    drawBullet(bullets[i], enemyImages[bullets[i].imageIndex]);
                    ctx.restore();
                    break;
                case 14:
                    if (bullets[i].shootTimer > 0) {
                        drawBullet(bullets[i], bulletImages[bullets[i].index]);
                    }
                    else {
                        drawBullet(bullets[i], otherImages.playerBombExploded);
                    }
                    break;
                case 16:
                    ctx.save();
                    ctx.fillStyle="#33beb7";
                    ctx.fillRect(bullets[i].x-bullets[i].width/2, bullets[i].y-bullets[i].height/2, bullets[i].width, bullets[i].height);
                    ctx.restore();
                    break;
                default:
                    drawBullet(bullets[i], bulletImages[bullets[i].index]);
                    break;
            }

        }
    }
}
function drawEnemies(enemies){
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].isBoss) {
            switch (enemies[i].index) {
                case 1:
                    ctx.save();
                    drawOutline(enemies[i]);
                    ctx.globalAlpha = 0.4;
                    ctx.drawImage(otherImages.frostAura, enemies[i].x - enemies[i].frostAuraWidth / 2, enemies[i].y - enemies[i].frostAuraHeight / 2, enemies[i].frostAuraWidth, enemies[i].frostAuraHeight);
                    ctx.restore();
                    drawEnemy(enemies[i], bossImages[enemies[i].index]);
                    break;
                case 3:
                    drawOutline(enemies[i]);
                    if (enemies[i].cycle == 0) {

                        drawEnemy(enemies[i], bossImages[enemies[i].index]);
                    }
                    else if (enemies[i].cycle == 1) {

                        drawEnemy(enemies[i], otherImages.mageWaterMode);
                    }
                    else {
                        drawEnemy(enemies[i], otherImages.mageRockMode);
                    }
                    break;
                case 4:
                    drawOutline(enemies[i]);
                    if (enemies[i].health <= enemies[i].maxHealth / 3) {

                        drawEnemy(enemies[i], otherImages.bulletHellBossEnraged);
                    }
                    else {

                        drawEnemy(enemies[i], bossImages[enemies[i].index]);
                    }
                    break;
                case 5:
                    drawOutline(enemies[i]);
                    drawEnemy(enemies[i], bossImages[enemies[i].index]);
                    if (enemies[i].gambleTimer > -60) {
                        switch (enemies[i].currentGamble) {
                            case 1:
                                ctx.fillStyle = "white";
                                break;
                            case 2:
                                ctx.fillStyle = "green";
                                break;
                            case 3:
                                ctx.fillStyle = "blue";
                                break;
                            case 4:
                                ctx.fillStyle = "purple";
                                break;
                            case 5:
                                ctx.fillStyle = "yellow";
                                break;
                        }
                        ctx.fillRect(enemies[i].x - 20, enemies[i].y - 20, 40, 40);
                    }
                    break;
                case 6:
                    drawSnakeBoss(enemies[i], bossImages[enemies[i].index]);
                    break;
                case 7:

                    ctx.save();
                    drawOutline(enemies[i]);
                    ctx.globalAlpha = 0.4;
                    ctx.filter = 'hue-rotate(-45deg)';
                    if (enemies[i].healAuraTimer > 0) {
                        ctx.drawImage(otherImages.healAura, enemies[i].x - enemies[i].healAuraHeight / 2, enemies[i].y - enemies[i].healAuraHeight / 2, enemies[i].healAuraWidth, enemies[i].healAuraHeight);
                    }
                    ctx.drawImage(otherImages.healAura, enemies[i].x - enemies[i].healAuraWidth / 2, enemies[i].y - enemies[i].healAuraHeight / 2, enemies[i].healAuraWidth, enemies[i].healAuraHeight);
                    ctx.restore();
                    if (enemies[i].isHealing) {

                        drawEnemy(enemies[i], otherImages.healerBossHealing);
                    }
                    else {
                        drawEnemy(enemies[i], bossImages[enemies[i].index]);
                    }
                    break;
                
                case 1000:
                    drawOutline(enemies[i]);
                    drawEnemy(enemies[i], otherImages.farmerBossCow);
                    break;
                default:
                    drawOutline(enemies[i]);
                    drawEnemy(enemies[i], bossImages[enemies[i].index]);
                    break;
            }
            continue;
        }
        switch (enemies[i].index) {
            case 5:
                if (enemies[i].deathTimer >= 0) {
                    //console.log(otherImages.zombieEnemyDead);
                    drawEnemy(enemies[i], otherImages.zombieEnemyDead);
                }
                else {
                    drawEnemy(enemies[i], enemyImages[enemies[i].index], showHealthBars);
                }
                break;
            case 8:
                drawGhostEnemy(enemies[i], enemyImages[enemies[i].index], showHealthBars);
                break;
            case 11:
                if (enemies[i].trollTimer > 0) {
                    drawEnemy(enemies[i], otherImages.mimicEnemyDead, showHealthBars);
                }
                else {
                    drawEnemy(enemies[i], enemyImages[enemies[i].index], enemies[i].showHealthBar);
                }
                break;
            case 14:
                if (enemies[i].releasing == true) {

                    drawEnemy(enemies[i], otherImages.spawnPortal, showHealthBars);
                }
                else if (enemies[i].speed == 0) {
                    ctx.lineWidth = 5;
                    ctx.strokeStyle = "black";
                    ctx.strokeRect(enemies[i].x - enemies[i].width / 2, enemies[i].y - enemies[i].height / 2, enemies[i].width, enemies[i].height);

                    drawEnemy(enemies[i], otherImages.spawner, showHealthBars);
                }
                else {
                    drawEnemy(enemies[i], enemyImages[enemies[i].index], showHealthBars);
                }

                break;
            case 15:
                if (enemies[i].exploding) {
                    ctx.save();
                    ctx.drawImage(otherImages.enemyExplosion, enemyies[i].x - enemies[i].width / 2, enemies[i].y - enemies[i].height / 2, enemies[i].width, enemies[i].height);
                    ctx.restore();
                }
                else drawEnemy(enemies[i], enemyImages[enemies[i].index], showHealthBars);
                break;
            case 16:
                drawMachineGunEnemy(enemies[i], enemyImages[enemies[i].index], enemies[i].angle - Math.PI / 4, showHealthBars);
                break;
            case 17:
                ctx.lineWidth = 5;
                ctx.strokeStyle = "blue";
                //ctx.globalAlpha=0.4;
                if (!enemies[i].moving) ctx.drawImage(otherImages.smoke, enemies[i].x - enemies[i].smokeWidth / 2, enemies[i].y - enemies[i].smokeHeight / 2, enemies[i].smokeWidth, enemies[i].smokeHeight);
                ctx.strokeRect(enemies[i].x - enemies[i].width / 2, enemies[i].y - enemies[i].height / 2, enemies[i].width, enemies[i].height);
                drawEnemy(enemies[i], enemyImages[enemies[i].index], showHealthBars);
                break;
            case 27:
                ctx.save();
                drawOutline(enemies[i]);
                if(enemies[i].chargingTimer<=0){
                    drawEnemy(enemies[i], enemyImages[enemies[i].index], showHealthBars);
                }
                else{
                    drawEnemy(enemies[i], otherImages.jumpingEnemyCharged, showHealthBars);
                }
                ctx.restore();
                break;
            case 28:
                ctx.save();
                drawOutline(enemies[i]);
                if(enemies[i].exploding){
                    ctx.filter = `brightness(${enemies[i].surviveTimer*-0.2+100}%)`;
                }
                drawEnemy(enemies[i],enemyImages[enemies[i].index], showHealthBars)
                ctx.restore();
                break;
            
            case 1000:
                if (enemies[i].offsetX == 0) {
                    //console.log(otherImages.zombieEnemyDead);
                    drawEnemy(enemies[i], otherImages.rotatedShield);
                }
                else {
                    drawEnemy(enemies[i], otherImages.enemyShield);
                }
                break;
            case 1001:
                ctx.save();
                ctx.lineWidth = 5;
                ctx.strokeStyle = "black";
                ctx.strokeRect(enemies[i].x - enemies[i].width / 2, enemies[i].y - enemies[i].height / 2, enemies[i].width, enemies[i].height);
                drawEnemy(enemies[i], otherImages.enemyWall, showHealthBars);
                ctx.restore();
                break;
            case 1002:
                ctx.save();
                drawOutline(enemies[i]);
                drawEnemy(enemies[i], otherImages.bouncyMinion, showHealthBars);
                ctx.restore();
                break;
            case 1003:

                if (enemies[i].width <= 0) break;
                ctx.save();
                ctx.strokeStyle = "blue";
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.arc(enemies[i].x, enemies[i].y, enemies[i].width / 2, 0, Math.PI * 2);
                ctx.stroke();
                drawEnemy(enemies[i], otherImages.snakeBossSegment);
                ctx.restore();
                break;
            case 1004:
                ctx.save();
                drawOutline(enemies[i]);
                drawEnemy(enemies[i], otherImages.sentryEngineerEnemy, showHealthBars);
                ctx.restore();
                break;
            case 1005:
                ctx.save();
                drawOutline(enemies[i]);
                drawEnemy(enemies[i], otherImages.laserEngineerEnemy, showHealthBars);
                ctx.restore();
                break;
            case 1006:
                ctx.save();
                drawOutline(enemies[i]);
                drawEnemy(enemies[i], otherImages.bombEngineerEnemy, showHealthBars);
                ctx.restore();
                break;
            case 1007:
                ctx.save();
                drawOutline(enemies[i]);
                ctx.globalAlpha = 0.4;
                ctx.drawImage(otherImages.frostAura, enemies[i].x - enemies[i].frostAuraWidth / 2, enemies[i].y - enemies[i].frostAuraHeight / 2, enemies[i].frostAuraWidth, enemies[i].frostAuraHeight);
                drawEnemy(enemies[i], otherImages.iceEngineerEnemy, showHealthBars);
                ctx.restore();
                break;
            case 1008:
                ctx.save();
                drawOutline(enemies[i]);
                drawEnemy(enemies[i], bossImages[11], showHealthBars);
                ctx.restore();
                break;
            case 1009:
                ctx.save();
                ctx.globalAlpha = 0.5*enemies[i].health/enemies[i].maxHealth+0.1;
                drawEnemy(enemies[i], otherImages.forcefield, showHealthBars);
                ctx.restore();
                break;
            case 1010:
                ctx.save();
                drawOutline(enemies[i]);
                ctx.globalAlpha = 0.4;
                ctx.drawImage(otherImages.frostAura, enemies[i].x - enemies[i].frostAuraWidth / 2, enemies[i].y - enemies[i].frostAuraHeight / 2, enemies[i].frostAuraWidth, enemies[i].frostAuraHeight);
                ctx.restore();
                drawEnemy(enemies[i], bossImages[1], showHealthBars);
                break;
            case 1011:
                ctx.save();
                drawOutline(enemies[i]);
                ctx.filter="hue-rotate(120deg)";
                drawEnemy(enemies[i], otherImages.spawner, showHealthBars);
                ctx.restore();
                ctx.save();
                let enemy=enemies[i];
                let x=enemy.x;
                let y=enemy.y;
                if (showHealthBars && enemy.hasHealthBar) {
                    ctx.fillStyle = "red";
                    ctx.fillRect(x - enemy.width / 2 - enemy.width / 4, y - enemy.height, enemy.width * 1.5, 15)
                    ctx.fillStyle = "green";
                    ctx.fillRect(x - enemy.width / 2 - enemy.width / 4, y - enemy.height, (enemy.width * 1.5) / enemy.maxHealth * enemy.health, 15)
                }
                ctx.restore();
                break;
            case 1012:
                ctx.save();
                drawOutline(enemies[i]);
                drawEnemy(enemies[i], enemyImages[9], showHealthBars);
                ctx.restore();
                break;
            case 1013:
                ctx.save();
                drawOutline(enemies[i]);
                drawEnemy(enemies[i], otherImages.calculusEnemySmallClone, showHealthBars);
                ctx.restore();
                break;
            case 1014:
                ctx.save();
                drawOutline(enemies[i]);
                drawEnemy(enemies[i], otherImages.calculusEnemyBigClone, showHealthBars);
                ctx.restore();
                break;
            case 1015:
                ctx.save();
                drawMachineGunEnemy(enemies[i], otherImages.crowbar, enemies[i].rotationAngle, false);
                ctx.restore();
                break;
            default:
                if(enemies[i].doesKnockback){
                    ctx.save();
                    drawOutline(enemies[i]);
                    drawEnemy(enemies[i], enemyImages[enemies[i].index], showHealthBars);
                    ctx.restore();
                }
                else drawEnemy(enemies[i], enemyImages[enemies[i].index], showHealthBars);
                break;
        }
    }
}
function drawEnemyBullets(enemyBullets){
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        switch (enemyBullets[i].index) {
            case 3:
                if (enemyBullets[i].explodeTimer > 0) {
                    switch(enemyBullets[i].type){
                        case 1:   
                            drawEnemy(enemyBullets[i], otherImages.poisonBombExploded);
                            break;
                        case 2:
                            drawEnemy(enemyBullets[i], enemyBulletImages[26]);
                            break;
                        case 3:
                            drawEnemy(enemyBullets[i], enemyBulletImages[27]);
                            break;
                    }
                }
                else {
                    drawBullet(enemyBullets[i], enemyBulletImages[enemyBullets[i].index]);
                }
                break;
            case 4:
                drawBlackHole(enemyBullets[i], enemyBulletImages[enemyBullets[i].index], otherImages.blackHoleBackground);
                break;
            case 5:
                drawLaser(enemyBullets[i], enemyBulletImages[enemyBullets[i].index]);
                break;
            case 18:
                ctx.save();
                ctx.filter = "brightness(200%)";
                drawBullet(enemyBullets[i], enemyBulletImages[enemyBullets[i].index]);
                ctx.restore();
                break;
            case 20:
                ctx.save();
                if (enemyBullets[i].explodeTimer > 0) {
                    drawBullet(enemyBullets[i], otherImages.enemyExplosion);
                }
                else {
                    drawBullet(enemyBullets[i], enemyBulletImages[enemyBullets[i].index]);
                }
                ctx.restore();
                break;
            case 30:
                
                ctx.save();
                ctx.drawImage(otherImages.enemyExplosion, enemyBullets[i].x - enemyBullets[i].width / 2, enemyBullets[i].y - enemyBullets[i].height / 2, enemyBullets[i].width, enemyBullets[i].height);
                ctx.restore();
                break;
            case 34:
                ctx.save();
                if (enemyBullets[i].explodeTimer > 0) {
                    drawBullet(enemyBullets[i], otherImages.enemyExplosion);
                }
                else {
                    drawBullet(enemyBullets[i], enemyBulletImages[enemyBullets[i].index]);
                }
                ctx.restore();
                break;
            default:
                drawBullet(enemyBullets[i], enemyBulletImages[enemyBullets[i].index]);
                break;
        }

    }
}
function drawPlayerInfo(player){
    if(player.statusEffects.blindness>0){
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, canvas.width, canvas.height);
        //ctx.arc(canvas.width/2, canvas.height/2, 80, 0, Math.PI * 2, true);
        let gradient = ctx.createRadialGradient(canvas.width/2, canvas.height/2, 0, canvas.width/2, canvas.height/2, 240);
        gradient.addColorStop(0, "rgba(0,0,0,0)");
        gradient.addColorStop(1, "rgba(0,0,0,1)");
        ctx.fillStyle = gradient;
        ctx.fill("evenodd");
        ctx.restore();
    }
    if(typeof window !=="undefined" && mapType==3){
        
        ctx.save();
        ctx.font = "50px Black Ops One";
        ctx.fillStyle = "black"
        ctx.fillText("X:"+Math.floor((player.x-1000)/10)+" Y:"+Math.floor((550-player.y)/10), 250, 40);
        ctx.restore();
        if(gameState.timeElapsed>10800 && gameState.timeElapsed<10800+360){
            ctx.save();
            ctx.font = "45px Black Ops One";
            ctx.fillStyle = "black"
            ctx.textAlign = "center";
            ctx.globalAlpha=Math.min(60,360+10800-gameState.timeElapsed)/60;
            ctx.fillText("You are taking too long. Enemy health and speed will ",canvas.width/2, 550 );
            ctx.fillText("start increasing until you defeat the boss.",canvas.width/2, 600 );
            ctx.restore();
        }
    }
    for (let i = 0;i<player.abilities.length; i++) {
        let ability = player.abilities[i];
        switch (ability.index) {
            case 0:
                if (BombIcon.version == 0) {
                    drawIcon(ability, abilityIconImages[ability.index], i);
                }
                else {
                    drawIcon(ability, otherImages.nukeIcon, i);
                }
                break;
            case 1:
                if (TimeWarpIcon.version == 0) {
                    drawIcon(ability, abilityIconImages[ability.index], i);
                }
                else {
                    drawIcon(ability, otherImages.timeStopIcon, i);
                }
                break;
            case 2:
                drawIcon(ability, abilityIconImages[ability.index], i);
                break;
            case 3:
                if (ability.mode == 1) {
                    drawIcon(ability, abilityIconImages[ability.index], i);
                }
                else if (ability.mode == 2) {
                    drawIcon(ability, otherImages.mageIceMode, i);
                }
                else {
                    drawIcon(ability, otherImages.mageWindMode, i);
                }
                break;
            case 4:
                ctx.save();
                drawIcon(ability, abilityIconImages[ability.index], i);
                ctx.font = "50px Black Ops One";
                ctx.fillStyle = "black";
                ctx.textAlign="right";
                ctx.fillText(ability.counterText, ability.counterTextX, ability.counterTextY);
                ctx.restore();
                break;
            default:
                drawIcon(ability, abilityIconImages[ability.index], i);
                break;
        }


    }
    
    let currentX=45;
    let currentY=175;
    if(typeof window !== "undefined" && (gamemode==5 || gamemode==10)){
        currentY+=50;
    }
    if (player.index == 5) {
        drawPheonixIcon(player.icon, otherImages.pheonixPlayerIcon);
    }
    else if(player.index==6){
        drawPheonixIcon(player.icon, collectableImages[2]);
    }
    for(let id in player.statusEffects){
        if(player.statusEffects[id]>0){  
            ctx.fillStyle="#676767";
            ctx.fillRect(currentX-35, currentY-35, 70, 70);
            ctx.drawImage(statusEffectImages[id], currentX - 35, currentY - 35, 70, 70);
            currentX+=80; 
        }
    }
    currentX=45;
    for(let id in player.RPGCollectables){
        if(player.RPGCollectables[id]==true){   
            ctx.fillStyle="#696969";
            ctx.fillRect(currentX-35, currentY+50, 100, 100);
            let temp=new Image();
            temp.src=`images/${id}.webp`;
            temp.height=100;
            temp.width=100;
            ctx.drawImage(temp, currentX - 35, currentY +50, 100, 100);
            currentX+=110; 
        }
    }
}
function drawPlayers(players){
    for(let i in players){
        let player=players[i];
        if(player.isFriendly!=true){
            let object=players[i];
            ctx.save();
            ctx.lineWidth = 10;
            ctx.strokeStyle = "green";
            ctx.strokeRect(object.x - object.width / 2, object.y - object.height / 2, object.width, object.height);
            ctx.restore();
        
            switch(player.index){
            
                case 1004:
                    ctx.save();
                    drawEnemy(player, otherImages.sentryEngineerEnemy, showHealthBars);
                    ctx.restore();
                    break;
                case 1005:
                    ctx.save();
                    drawEnemy(player, otherImages.laserEngineerEnemy, showHealthBars);
                    ctx.restore();
                    break;
                case 1006:
                    ctx.save();
                    drawEnemy(player, otherImages.bombEngineerEnemy, showHealthBars);
                    ctx.restore();
                    break;
                case 1007:
                    ctx.save();
                    ctx.globalAlpha = 0.4;
                    ctx.drawImage(otherImages.frostAura, player.x - player.frostAuraWidth / 2, player.y - player.frostAuraHeight / 2, player.frostAuraWidth, player.frostAuraHeight);
                    drawEnemy(player, otherImages.iceEngineerEnemy, showHealthBars);
                    ctx.restore();
                    break;
                case 1001:
                    ctx.save();
                    drawEnemy(player, otherImages.enemyWall, showHealthBars);
                    ctx.restore();
                    break;
            }
        }
        else{
            switch(player.index){
                case 1:
                    if (player.inputs.right) {
                        if(player.health>0)drawPlayer(player, otherImages.tankPlayerMirrored);
                    }
                    else {
                        if(player.health>0)drawPlayer(player, playerImages[player.index]);
                    }
                    break;
                case 9:
                    ctx.save();
                    ctx.globalAlpha = 0.4;
                    ctx.drawImage(otherImages.redCircle, players[i].x - players[i].damageAuraWidth / 2, players[i].y - players[i].damageAuraHeight / 2, players[i].damageAuraWidth, players[i].damageAuraHeight);
                    ctx.restore();
                    drawPlayer(player, playerImages[player.index]);
                    break;
                case 10:
                    ctx.save();
                    ctx.globalAlpha = 0.4;
                    if(player.healTimer>0){
                        ctx.drawImage(otherImages.healAura, players[i].x - players[i].healAuraWidth / 2, players[i].y - players[i].healAuraHeight / 2, players[i].healAuraWidth, players[i].healAuraHeight);
                    }
                    ctx.drawImage(otherImages.healAura, players[i].x - players[i].healAuraWidth / 2, players[i].y - players[i].healAuraHeight / 2, players[i].healAuraWidth, players[i].healAuraHeight);
                    ctx.restore();
                    drawPlayer(player, playerImages[player.index]);
                    break;
                case 11:
                    ctx.save();
                    
                    ctx.globalAlpha = 0.5;
                    ctx.drawImage(bulletImages[2], player.x-2000, player.y-player.laserWidth/2, 4000, player.laserWidth);
                    ctx.drawImage(bulletImages[2], player.x-player.laserWidth/2, player.y-2000, player.laserWidth, 4000);
                    drawPlayer(player, playerImages[player.index]);
                    ctx.restore();
                    break;
                case 12:
                    ctx.save();
                    ctx.filter="invert(100%)";
                    drawPlayer(player, playerImages[player.ownerIndex]);
                    ctx.restore();
                    break;
                case 13:
                    ctx.save();
                    for(let i=0;i<player.inheritedEnemies.length;i++){
                        if(player.inheritedEnemies[i].isBoss && player.inheritedEnemies[i].index==1){
                            ctx.globalAlpha = 0.4;
                            ctx.drawImage(otherImages.frostAura, player.x - player.inheritedEnemies[i].frostAuraWidth / 2, player.inheritedEnemies[i].y - player.inheritedEnemies[i].frostAuraHeight / 2, player.inheritedEnemies[i].frostAuraWidth, player.inheritedEnemies[i].frostAuraHeight);
                            ctx.globalAlpha=1;
                        }
                    }
                    drawPlayer(player, playerImages[13]);
                    ctx.restore();
                    break;
                default:
                    if(player.health>0)drawPlayer(player, playerImages[player.index]);
                    break;
            }

        }
    }
}
function checkNaturalDisaster(gameState){
    gameState.nextDisaster--;
    if(gameState.nextDisaster==200){
        
        let text=document.getElementById("modifierText");
        gameState.chosenDisaster=Math.ceil(Math.random()*5);
        switch(gameState.chosenDisaster){
            case 1:
                text.textContent="WARNING: Hurricane Incoming";
                break;
            case 2:
                text.textContent="WARNING: Volcano Incoming";
                break;
            case 3:
                text.textContent="WARNING: Tornado Incoming";
                break;
            case 4:
                text.textContent="WARNING: Avalanche Incoming";
                break;
            case 5:
                text.textContent="WARNING: Blizzard Incoming";
                break;
        }
    }
    if(gameState.nextDisaster<=0){
        gameState.nextDisaster=Math.round(Math.random()*1000+1800);
        let text=document.getElementById("modifierText");
        text.textContent="Disaster: ";
        switch(gameState.chosenDisaster){
            case 1:
                let forceX=Math.random();
                let forceY=Math.random();
                forceX*=forceX;
                forceY*=forceY;
                forceX*=Math.random()<0.5 ? 1:-1;
                forceY*=Math.random()<0.5 ? 1:-1;
                let totalForce=Math.hypot(forceX,forceY);
                if(totalForce<0.4){
                    text.textContent+="Weak Hurricane";
                }
                else if(totalForce<0.8){
                    text.textContent+="Moderate Hurricane";
                }
                else{
                    text.textContent+="Severe Hurricane";
                }
                gameState.mapObjects.push(new Hurricane(0.05+forceX/10, 0.05+forceY/10, gameState.nextDisaster));
                break;
            case 2:
                let size=Math.random();
                size*=size;
                
                if(size<0.4){
                    text.textContent+="Weak Volcano";
                }
                else if(size<0.7){
                    text.textContent+="Moderate Volcano";
                }
                else{
                    text.textContent+="Severe Volcano";
                }
                gameState.mapObjects.push(new Volcano(0.5+size/2, gameState.nextDisaster));
                break;
            case 3:
                let tornadoSeverity=Math.random();
                tornadoSeverity*=tornadoSeverity;
                
                if(tornadoSeverity<0.4){
                    text.textContent+="Weak Tornado";
                }
                else if(tornadoSeverity<0.7){
                    text.textContent+="Moderate Tornado";
                }
                else{
                    text.textContent+="Severe Tornado";
                }
                gameState.mapObjects.push(new Tornado(0.5+tornadoSeverity/2, gameState.nextDisaster));
                break;
            case 4:
                let avalancheSeverity=Math.random();
                avalancheSeverity*=avalancheSeverity;
                
                if(avalancheSeverity<0.4){
                    text.textContent+="Weak Avalanche";
                }
                else if(avalancheSeverity<0.7){
                    text.textContent+="Moderate Avalanche";
                }
                else{
                    text.textContent+="Severe Avalanche";
                }
                gameState.mapObjects.push(new Avalanche(0.5+avalancheSeverity/2, gameState.nextDisaster));
                break;
            case 5:
                let blizzardSeverity=Math.random();
                blizzardSeverity*=blizzardSeverity;
                
                if(blizzardSeverity<0.4){
                    text.textContent+="Weak Blizzard";
                }
                else if(blizzardSeverity<0.7){
                    text.textContent+="Moderate Blizzard";
                }
                else{
                    text.textContent+="Severe Blizzard";
                }
                gameState.mapObjects.push(new Blizzard(blizzardSeverity, gameState.nextDisaster));
                break;

        }
    }
}


async function EndGame(win) {
    if (typeof window !== "undefined" && difficulty > 1 && win==true && BuilderPlayer.unlocked == false) {
        BuilderPlayer.unlocked = true;
        newEnemyQueue.push("images/builderPlayer.webp");
        
        ChangePage("newEnemyPage");
        isPlayerUnlocked.push(true);
        return;
    }
    gameOver = true;
    if (gamemode == 0) {
        EndTutorial();
        return;
    }
    if (win) {
        await delay(1500);
        if(gamemode>1 && gamemode<100 && gamemodeBeaten[gamemode]==0){
            gamemodeBeaten[gamemode]=1;
            gamemodeBeatenCount++;
        }
        switch(difficulty){
            case 1:
                difficultyBeaten["Easy"]=true;
                list = document.querySelectorAll('[id$="normalDifficultyButton"]');
                for(let j in list){
                    list[j].disabled=false;
                }
                break;
            case 2:
                difficultyBeaten["Medium"]=true;
                list = document.querySelectorAll('[id$="hardDifficultyButton"]');
                for(let j in list){
                    list[j].disabled=false;
                }
                break;
            case 3:
                difficultyBeaten["Hard"]=true;
                list = document.querySelectorAll('[id$="extremeDemonDifficultyButton"]');
                for(let j in list){
                    list[j].disabled=false;
                }
                break;
        }
    }
    else {
        await delay(3000);
    }
    ctx.strokeStyle = 'white';
    canvas.style.display = "none";
    ctx.filter = "none";
    if (healthBar) {
        healthBar.image1.remove();
        healthBar.image2.remove();
    }
    if (levellingBar) {
        levellingBar.image1.remove();
        levellingBar.image2.remove();
    }
    if (document.getElementById("pheonixIcon")) {
        document.getElementById("pheonixIcon").remove()
    }
    if (document.getElementById("pheonixText")) {
        document.getElementById("pheonixText").remove()
    }
    if (document.getElementById("modifierText")) {
        document.getElementById("modifierText").remove();
    }
    for (let i = 0; i < playerAbilities.length; i++) {
        playerAbilities[i].indicator.text.remove();
        playerAbilities[i].image.remove();
        if (playerAbilities[i].counterText) {
            playerAbilities[i].counterText.text.remove();
        }
    }
    if (shieldBar) {
        shieldBar.image1.remove();
        shieldBar.image2.remove();
    }


    if (win == true) {
        ChangePage("winPage", true);
    }
    else {
        ChangePage("losePage", true);
    }
}


async function newEnemyText() {
    if (gamemode == 100) return;
    let text = document.getElementById("introText");
    text.style.color = "white";
    text.style.backgroundColor = "black";
    if(obtainingCollectable){
        text.textContent="Item Acquired!";
        
    }
    else if (isPlayerUnlocked[0] == false) {
        text.textContent = "New Enemy Discovered!";
    }
    else {
        text.textContent = "New Character Unlocked!"
    }
    let image = document.createElement("img");
    image.src = newEnemyQueue[0];
    image.style.position = 'fixed';
    image.style.width = "40vmin";
    image.style.height = "40vmin";
    image.style.left =  "50%";
    image.style.top =  "50%";
    image.style.transform = "translate(-50%, -50%)";
    image.style.zIndex = 100;
    document.body.appendChild(image);

    let description = document.createElement("div");
    description.style.position = 'fixed';
    description.style.fontSize="40px";
    description.style.width="90%";
    description.style.color = "black";
    description.style.backgroundColor = "white";
    if(obtainingCollectable){
        description.style.border="5px solid black";
        switch(newEnemyQueue[0]){
            case "images/omenGlobe.webp":
                description.textContent="Tier 2 Upgrades have a higher chance of appearing.";
                image.style.width="39vmin";
                image.style.height="52.5vmin";
                image.style.top="45%"
                break;
            case "images/cloner.webp":
                description.textContent="Every 20 damage taken, spawn a temporary invincible clone.";
                image.style.width="36vmin";
                image.style.height="48vmin";
                image.style.top="45%"
                break;
            case "images/brewingStand.webp":
                description.textContent="Speed, Strength, and Regeneration potions can spawn on the map.";
                image.style.width="50vmin";
                image.style.height="50vmin";
                image.style.top="45%"
                break;
        }
    }
    description.style.fontFamily="Black Ops One";
    description.style.left =  "50%";
    description.style.top =  "80%";
    description.style.transform = "translate(-50%, -50%)";
    description.style.zIndex = 100;
    document.body.appendChild(description);

    let unlock=true;
    for(let i=0;i<ENEMYTYPES.length;i++){
        if(ENEMYTYPES[i].seen!=true){
            unlock=false;
            break;
        }
    }
    for(let i=0;i<BOSSENEMYTYPES.length;i++){
        if(BOSSENEMYTYPES[i].seen!=true){
            unlock=false;
            break;
        }
    }
    if(unlock==true){
        ShapeshifterPlayer.unlocked=true;
    }
    continueFlag = true;
    await delay(3000);
    if(obtainingCollectable){
        await delay(1000);
        obtainingCollectable=false;
    }
    continueFlag = false;
    image.remove();
    description.remove();
    isPlayerUnlocked.splice(0, 1);
    if(gameState.currentWave!=12)ChangePage("gamePage", false);
    else EndGame(true);
}

