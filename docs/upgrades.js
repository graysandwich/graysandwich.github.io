
class Upgrade{
    constructor(index, name, tier){
        this.index=index;
        this.name=name;
        this.tier=tier;
        this.dead=false;
    }
    remove(){
    }
    //literally just stealing Balatro's method 
    calculate(type, otherInfo){
    }
    static checkUnlockConditions(tier, index){
        if(tier==1 && player.boughtUpgrades[index]>=1)return false;
        if(tier==2 && boughtTier2Upgrades[index]>=1) return false;
        return true;
    }
    getName(){
        return this.name;
    }
}
class IncreaseDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.damageIncrease=amount;
        player.damage += amount;
        player.boughtUpgrades[index]+=0.5;
        boughtTier2Upgrades[index]+=0.5;
        
    }
    remove(){
        player.damage-=this.damageIncrease;
        player.boughtUpgrades[this.index]-=0.5;
        boughtTier2Upgrades[this.index]-=0.5;
    }
}
class IncreaseMaxHealth extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, `+${amount} Max Health`, tier);
        this.healthIncrease=amount;
        player.health += amount;
        player.maxHealth += amount;
        player.originalMaxHealth+=amount;
        player.boughtUpgrades[index]+=0.5;
        
    }
    remove(){
        if(player.maxHealthHalved==false)player.maxHealth-=this.healthIncrease;
        else player.maxHealth-=this.healthIncrease/2;
        player.originalMaxHealth-=this.healthIncrease;
        player.health=Math.min(player.health, player.maxHealth);
        player.boughtUpgrades[this.index]-=0.5;
        Draw();
    }
    
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==6)return false;
        return true;
    }
}
class IncreaseProjectiles extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, `+${amount} Projectiles`, tier);
        this.projectileIncrease=amount;
        player.projectiles+=amount;
        player.boughtUpgrades[index]+=0.5;
        boughtTier2Upgrades[index]+=0.5;
    }
    remove(){
        player.projectiles-=this.projectileIncrease;
        player.boughtUpgrades[this.index]-=0.5;
        boughtTier2Upgrades[1]-=0.5;
    }
}
class AddFrostProjectile extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, `+${amount} Frost Projectile`, tier);
        this.projectileIncrease=amount;
        player.frostProjectiles += amount;
        player.frostProjectileMaxCooldown = 75 / player.frostProjectiles;
    }
    remove(){
        player.frostProjectiles-=this.projectileIncrease;
        player.frostProjectileMaxCooldown = 75 / player.frostProjectiles;
    }
}
class AddLaserProjectiles extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, `Add Laser`, tier);
        player.boughtUpgrades[this.index]=1;
        gameState.bullets.push(new PlayerLaser(-Math.PI / 2, player.x, player.y, player))
        player.boughtUpgrades[4] = 1;
        player.boughtUpgrades[24]=0;
        
    }
    remove(){
        for(let i=0;i<gameState.bullets.length;i++){
            if(gameState.bullets[i] instanceof PlayerLaser){
                gameState.bullets.splice(i, 1);
            }
        }
        player.boughtUpgrades[this.index]=0;
        player.boughtUpgrades[24]=1;
        Draw();
    }
}
class SpeedUpAttacks extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, `${amount}% Faster Attack Speed`, tier);
        this.amount=amount/100;
        player.boughtUpgrades[index]+=0.25;
        player.attackSpeed -= player.attackSpeed*this.amount;
        player.attackSpeedMultiplier-=player.attackSpeedMultiplier*this.amount;
        
    }
    remove(){
        player.boughtUpgrades[this.index]-=0.25;
        let increase=1/(1-this.amount);
        player.attackSpeed*=increase;
        player.attackSpeedMultiplier*=increase;
    }
}
class AddSiphon extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, `+${amount} Lifesteal`, tier);
        this.amount=amount;
        player.siphon+=amount;
        player.boughtUpgrades[index]+=0.5;
    }
    remove(){
        player.siphon-=this.amount;
        player.boughtUpgrades[this.index]-=0.5;
    }
}
class MultiplyXPGain extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, `+${amount}% XP Gain From All Sources`, tier);
        this.amount=1+amount/100;
        player.xpMultiplier *= this.amount;
        player.boughtUpgrades[index] =1;
    }
    remove(){
        player.xpMultiplier/=this.amount;
        player.boughtUpgrades[this.index]=0;
    }
}
class AddBomb extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, `Bomb Ability`, tier);
        
        let temp = new BombIcon(50, player.abilities.length)
        player.abilities.push(temp)
        gameState.abilityIcons.push(temp);
        player.boughtUpgrades[index] = 1;
    }
    remove(){
        for(let i=0;i<player.abilities.length;i++){
            if(player.abilities[i] instanceof BombIcon){
                player.abilities.splice(i, 1);
            }
        }
        player.boughtUpgrades[this.index] = 0;
        Draw();
    }
}
class AddTimeWarp extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        
        let temp = new TimeWarpIcon(50, player.abilities.length)
        player.abilities.push(temp)
        gameState.abilityIcons.push(temp);
        player.boughtUpgrades[index] = 1;
        
    }
    remove(){
        for(let i=0;i<player.abilities.length;i++){
            if(player.abilities[i] instanceof TimeWarpIcon){
                player.abilities.splice(i, 1);
            }
        }
        player.boughtUpgrades[this.index] = 0;
        Draw();
    }
}
class AddPassiveHealing extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.passiveHealing+=amount;
    }
    remove(){
        player.passiveHealing-=this.amount;
    }
}
class AddProtectors extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        for(let i=0;i<amount;i++){
            gameState.bullets.push(new ProtectorBullet(1, player, gameState.protectorBullets));
        }
        ProtectorBullet.Spacing(player, gameState.protectorBullets);
        
    }
    remove(){
        gameState.protectorBullets.splice(gameState.protectorBullets.length-this.amount,this.amount);
        let count=0;
        for(let i=gameState.bullets.length;i>=0;i--){
            if(gameState.bullets[i] instanceof ProtectorBullet){
                count++;
                gameState.bullets.splice(i,1);
                if(count==this.amount)break;
            }
        }
        ProtectorBullet.Spacing(player, gameState.protectorBullets)
        Draw();
    }
}
class AddShield extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.boughtUpgrades[index]=1;
        
        let temp=new PlayerShield(amount, player);
        gameState.bullets.push(temp);
    }
    remove(){
        for(let i=gameState.bullets.length;i>=0;i--){
            if(gameState.bullets[i] instanceof PlayerShield){
                gameState.bullets.splice(i,1);
                player.shieldHealth=0;
                player.shieldMaxHealth=0;
            }
        }
        player.boughtUpgrades[this.index]=0;
        Draw();
    }
}
class BulletWipe extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        let temp = new BulletDeleterIcon(50, player.abilities.length)
        player.abilities.push(temp)
        gameState.abilityIcons.push(temp);
        player.boughtUpgrades[index] = 1;
    }
    remove(){
        player.boughtUpgrades[this.index]=0;
        for(let i=0;i<player.abilities.length;i++){
            if(player.abilities[i] instanceof BulletDeleterIcon){
                player.abilities.splice(i, 1);
            }
        }
        Draw();
    }
}
class TradeoffDeal extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.damageMultiplier*=amount;
        player.damageTakenMultiplier*=amount;
        player.boughtUpgrades[index] = 1;
    }
    remove(){
        player.damageMultiplier/=this.amount;
        player.damageTakenMultiplier/=this.amount;
        player.boughtUpgrades[this.index]=0;
        
    }
}
class IncreaseProjectileSize extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.projectileSizeMultiplier*=amount;
        player.boughtUpgrades[index] +=0.5;
    }
    remove(){
        player.projectileSizeMultiplier/=this.amount;
        player.boughtUpgrades[this.index]-=0.5;
        
    }
}
class MakeIceBulletsPierce extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        player.iceBulletsPierce=true;
        player.boughtUpgrades[index] =1;
    }
    remove(){
        player.boughtUpgrades[this.index]=0;
        player.iceBulletsPierce=false;
        
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return true;
        return false;
    }
}
class IncreaseFireDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.fireDamage+=amount;
        player.boughtUpgrades[index] +=0.5;
    }
    remove(){
        player.fireDamage-=this.amount;
        player.boughtUpgrades[this.index]-=0.5;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return true;
        return false;
    }
}
class PassiveSpawns extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.passiveSpawning=true;
        player.boughtUpgrades[index] =1;
    }
    remove(){
        player.passiveSpawning=false;
        player.boughtUpgrades[this.index]=0;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==5)return true;
        return false;
    }
}
class AddShockwave extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        let temp = new ShockwaveIcon(50, player.abilities.length)
        player.abilities.push(temp)
        gameState.abilityIcons.push(temp);
        boughtTier2Upgrades[index] = 1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
        for(let i=0;i<player.abilities.length;i++){
            if(player.abilities[i] instanceof ShockwaveIcon){
                player.abilities.splice(i, 1);
            }
        }
        Draw();
    }
}
class IncreaseTornadoDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.tornadoDamage+=amount;
        player.boughtUpgrades[this.index]+=0.5;
    }
    remove(){
        player.tornadoDamage-=this.amount;
        player.boughtUpgrades[this.index]-=0.5;
        
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return true;
        return false;
    }
}
class AddRebirth extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        player.rebirth+=1;
        boughtTier2Upgrades[this.index]=1;
    }
    remove(){
        if(player.rebirth>0)player.rebirth--;
        boughtTier2Upgrades[this.index]=0;
        Draw();
    }
}
class AddWindAttack extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        if(chosenCharacter!=4) player.windProjectiles+=amount;
        else player.projectiles+=amount;
    }
    remove(){
        
        if(chosenCharacter!=4) player.windProjectiles-=this.amount;
        else player.projectiles-=this.amount;
        
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false) return false;
        if(chosenCharacter==8)return false;
        return true;
    }
}
class AddSpeed extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.speed+=1;
    }
    remove(){
        player.speed-=1;   
    }
}
class IncreaseSlowedDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.slowedDamageMultiplier*=amount;
        player.boughtUpgrades[index]=1;
    }
    remove(){
        player.slowedDamageMultiplier/=this.amount;
        player.boughtUpgrades[this.index]=0;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddFrostProjectile)return true;
        }
        return false;
    }
}
class IncreaseBombDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.bombDamage+=amount;
    }
    remove(){
        player.bombDamage-=this.amount;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddBomb)return true;
        }
        return false;
    }
}
class IncreaseLaserDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.laserDamage+=amount;
    }
    remove(){
        player.laserDamage-=this.amount;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddLaserProjectiles)return true;
        }
        return false;
    }
}
class AddTimeStop extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        boughtTier2Upgrades[index]=1;
        TimeWarpIcon.version=1;
    }
    remove(){
        TimeWarpIcon.version=0;
        player.boughtUpgrades[this.index]=0;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddTimeWarp)return true;
        }
        return false;
    }
}
class AddBouncingProjectile extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        player.bouncingProjectiles+=amount;
        player.bouncingProjectileMaxCooldown = 240 / player.bouncingProjectiles;
    }
    remove(){
        player.bouncingProjectiles-=this.amount;
        player.bouncingProjectileMaxCooldown = 240 / player.bouncingProjectiles;
    }
}
class IncreaseProtectorDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.protectorDamage+=amount;
    }
    remove(){
        player.protectorDamage-=this.amount;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddProtectors)return true;
        }
        return false;
    }
}
class AddNuke extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        BombIcon.version=1;
        boughtTier2Upgrades[index]=1;
        UPGRADES[23].text=v=> `+${v*2} Bomb Damage`;
    }
    remove(){
        BombIcon.version=0;
        UPGRADES[23].text=v=> `+${v} Bomb Damage`;
        boughtTier2Upgrades[this.index]=0;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddBomb)return true;
        }
        return false;
    }
}
class IncreaseBouncingBulletDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.bouncingBulletDamage+=amount;
    }
    remove(){
        player.bouncingBulletDamage-=this.amount;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddBouncingProjectile)return true;
        }
        return false;
    }
}
class AddStrengthPotions extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        gameState.strengthPotionSpawnRate+=amount;
        player.boughtUpgrades[index]=1;
    }
    remove(){
        gameState.strengthPotionSpawnRate-=this.amount;
        player.boughtUpgrades[this.index]=0;
    }
}
class AddStrengthBuff extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        player.overheal+=1;
        player.boughtUpgrades[index]=1;
    }
    remove(){
        player.overheal-=1;
        player.boughtUpgrades[this.index]=0;
    }
}
class AddBuilderTower extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        let temp = new BuildIcon(50, player.abilities.length, amount)
        player.abilities.push(temp)
        gameState.abilityIcons.push(temp);
        player.boughtUpgrades[index] = 1;
    }
    remove(){
        for(let i=0;i<player.abilities.length;i++){
            if(player.abilities[i] instanceof BuildIcon && player.abilities[i].index==this.amount){
                player.abilities.splice(i, 1);
            }
        }
        player.boughtUpgrades[this.index]=0;
        Draw();
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==7)return true;
        return false;
    }
}
class AddSentryTower extends AddBuilderTower{
    constructor(index, amount, text, tier){
        super(index, 7, text, tier);
    }
}
class AddDamageAuraTower extends AddBuilderTower{
    constructor(index, amount, text, tier){
        super(index, 8, text, tier);
    }
}
class AddHealAuraTower extends AddBuilderTower{
    constructor(index, amount, text, tier){
        super(index, 9, text, tier);
    }
}
class AddLaserTower extends AddBuilderTower{
    constructor(index, amount, text, tier){
        super(index, 10, text, tier);
    }
}
class AddPassiveBolts extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.passiveBoltProduction+=amount;
    }
    remove(){
        player.passiveBoltProduction-=this.amount;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==7)return true;
        return false;
    }
}
class DoublePositiveEffects extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.doublePositiveEffects=true;
        player.boughtUpgrades[index]=2;
    }
    remove(){
        player.doublePositiveEffects=false;
        player.boughtUpgrades[this.index]=0;

    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddTimeWarp || player.inventory[i] instanceof AddStrengthPotions || player.inventory[i] instanceof AddStrengthBuff || player.inventory[i] instanceof AddRegeneration)return true;
        }
        return false;
    }
}
class AddRegeneration extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        player.boughtUpgrades[index]=1;
    }
    remove(){
        player.boughtUpgrades[this.index]=0;
    }
}
class AddBlackHole extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        
        let temp = new BlackHoleIcon(50, player.abilities.length)
        player.abilities.push(temp)
        gameState.abilityIcons.push(temp);
        player.boughtUpgrades[index]=1;
    }
    remove(){
        for(let i=0;i<player.abilities.length;i++){
            if(player.abilities[i] instanceof BlackHoleIcon){
                player.abilities.splice(i, 1);
            }
        }
        player.boughtUpgrades[this.index] = 0;
        Draw();
    }
}
class HalveCollisionDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.collisionDamageMultiplier*=amount;
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        player.collisionDamageMultiplier/=this.amount;
        boughtTier2Upgrades[this.index]=0;
    }
}
class IncreaseHealthPotionDensity extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        healthPotionSpawnMultiplier *=amount;
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        healthPotionSpawnMultiplier/=this.amount;
        boughtTier2Upgrades[this.index]=0;
    }
}
class GiveAbility extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        this.image=UPGRADES[index].image;
        let temp=new ENEMYTYPES[amount](ENEMYTYPES[amount].speed, ENEMYTYPES[amount].health);
        this.temp=temp;
        temp.owner=player;
        temp.x=player.x;
        temp.y=player.y;
        let count=1;
        switch(amount){
            case 1:
                temp.reloadSpeed/=3;
                break;
            case 2:
                temp.reloadSpeed/=2;
                break;
            case 3:
                temp.reloadSpeed/=2;
                break;
            case 4:
                temp.reloadSpeed/=2;
                break;
            case 9:
                temp.reloadSpeed/=1.5;
                break;
            case 10:
                temp.reloadSpeed/=1.5;
                break;
            case 22:
                temp.maxHealth=Math.round(temp.maxHealth/3);
                temp.health=Math.round(temp.maxHealth/3);
                break;
        }
        for(let i=0;i<player.inheritedEnemies.length;i++){
            if(player.inheritedEnemies[i].index==amount){
                count++;
            }
        }
        for(let i=0;i<player.inheritedEnemies.length;i++){
            if(player.inheritedEnemies[i].index==amount){
                player.inheritedEnemies[i].shootTimer=(i+1)*player.inheritedEnemies[i].reloadSpeed/count;
            }
        }
        temp.shootTimer=temp.reloadSpeed;
        if(count==0){
            temp.shootTimer/=2;
        }
        player.inheritedEnemies.push(temp);
        if(amount==8){
            player.boughtUpgrades[44]=1;
        }
        else if(amount==12){
            temp.maxWalls=99999;
            temp.wallHealth=20;
        }
        else if(amount==22){
            player.boughtUpgrades[52]=1;
        }
        else if(amount==15){
            player.boughtUpgrades[53]=1;
        }
    }
    remove(){
        let amount=this.amount;
        if(amount==8){
            player.boughtUpgrades[44]=0;
        }
        else if(amount==22){
            player.boughtUpgrades[52]=0;
        }
        else if(amount==15){
            player.boughtUpgrades[53]=0;
        }
        for(let i=0;i<player.inheritedEnemies.length;i++){
            if(player.inheritedEnemies[i]==this.temp){
                player.inheritedEnemies.splice(i,1);
                break;
            }
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==8){
            let value=UPGRADES[index].defaultValue;
            if((value==8 || value==9 || value==10) && gameState.currentWave<3)return false;
            if((value==12 || value==13 || value==15 || value==16 || value==18) && gameState.currentWave<5)return false;
            if((value==24 || value==25) && gameState.currentWave<7)return false;
            if(value==24 && gamemode==4)return false;
            return true;
        }
        return false;
    }
}
class GiveBossAbility extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        this.image=TIER2UPGRADES[index].image;
        let temp=new BOSSENEMYTYPES[amount](BOSSENEMYTYPES[amount].speed, BOSSENEMYTYPES[amount].health, [], 1);
        this.temp=temp;
        temp.owner=player;
        temp.x=player.x;
        temp.y=player.y;
        switch(amount){
            case 0:
                temp.reloadSpeed*=1.5;
                break;
            case 1:
                temp.frostAuraHeight/=2;
                temp.frostAuraWidth/=2;
                break;
            case 4:
                temp.walkTimer=0;
                temp.reloadLaser*=1.5;
                temp.reloadSpiral*=1.5;
                temp.reloadLooping*=1.5;
                break;
            case 8:
                temp.reloadSpeed*=2;
                break;


        }
        boughtTier2Upgrades[index]=1;
        player.inheritedEnemies.push(temp);
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
        for(let i=0;i<player.inheritedEnemies.length;i++){
            if(player.inheritedEnemies[i]==this.temp){
                player.inheritedEnemies.splice(i,1);
                break;
            }
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==8){
            let value=UPGRADES[index].defaultValue;
            if(value==5 || value==7 || value==8 && gameState.currentWave<7)return false;
            if(value==7 && gamemode==4)return false;
            return true;
        }
        return false;
    }
}
class MysteryBox extends Upgrade{
    //my code is beyond spaghetti its more like macaroni now
}
class AddScalingUpgrade extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.scaling=amount/100;
        this.currentAmount=0;
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
        player.damage-=this.currentAmount;
    }
    calculate(type, otherInfo){
        if(type==="enemyKilled"){
            player.damage+=this.scaling;
            this.currentAmount+=this.scaling;
        }
    }
    getName(){
        return `+${Math.floor(this.currentAmount*100)/100}${this.name.slice(2)}`;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return false;
        return true;
    }
}
class IncreaseNonBossDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    
    calculate(type, otherInfo){
        if(type==="dealDamage" && !otherInfo.enemy.isBoss){
            otherInfo.damage*=this.amount;
        }
    }
}
class IncreaseBombXPGain extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount/200;
        
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    calculate(type, otherInfo){
        if(type==="enemyKilled" && otherInfo.enemy.killSource instanceof PlayerBomb){
            otherInfo.xp*=this.amount;
        }
    }
    
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddBomb)return true;
        }
        return false;
    }
}
class GiveLaserStun extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    calculate(type, otherInfo){
        if(type==="dealDamage" && otherInfo.bullet instanceof PlayerLaser){
            otherInfo.enemy.statusEffects.stun=Math.max(otherInfo.enemy.statusEffects.stun, 10);
        }
    }
    
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddLaserProjectiles)return true;
        }
        return false;
    }
}
class MakeProtectorsUpgrade extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    calculate(type, otherInfo){
        if(type==="dealDamage" && otherInfo.bullet instanceof ProtectorBullet){
            let bullet=otherInfo.bullet;
            bullet.damageDealt+=player.protectorDamage+bullet.addedDamage;
            
            if(bullet.level==1 && bullet.damageDealt>=this.amount || bullet.level==2 && bullet.damageDealt>=this.amount*4 || bullet.level==3 && bullet.damageDealt>=this.amount*10){
                bullet.addedDamage+=0.5;
                bullet.size*=1.5;
                bullet.distanceToCenter*=1.25;
                bullet.level++;
            }
        }
    }
    
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddProtectors)return true;
        }
        return false;
    }
}
class IncreaseBouncingBulletBossDamage extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    
    calculate(type, otherInfo){
        if(type==="dealDamage" && otherInfo.enemy.isBoss && otherInfo.bullet instanceof BouncingBullet){
            otherInfo.damage*=this.amount;
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        for(let i=0;i<player.inventory.length;i++){
            if(player.inventory[i] instanceof AddBouncingProjectile)return true;
        }
        return false;
    }
}
class TemporaryDamageIncrease extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        this.timer=3600;
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    
    calculate(type, otherInfo){
        if(type==="framePassed"){
            this.timer--;
            if(this.timer<=0){
                this.dead=true;
            }
        }
        else if(type==="dealDamage"){
            otherInfo.damage*=2;
        }
    }
    getName(){
        return `+${this.name.slice(0,this.name.length-10)}${Math.floor(this.timer/60)}${this.name.slice(this.name.length-8)}`;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return false;
        return true;
    }
}
class IncreaseDamageIfLessUpgrades extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        boughtTier2Upgrades[index]=1;
        this.active=false;
        if(player.inventory.length<=5){
            player.damage+=amount;
            this.active=true;
        }
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
        if(this.active){
            player.damage-=this.amount;
        }
    }
    
    calculate(type, otherInfo){
        if(type==="upgradeBought"){
            if(player.inventory.length>5 && this.active==true){
                player.damage-=this.amount;
                this.active=false;
            }
        }
        else if(type==="upgradeRemoved"){
            if(player.inventory.length<=5 && this.active==false){
                player.damage+=this.amount;
                this.active=true;
            }
        }
    }
    getName(){
        return this.name+" "+(player.inventory.length<=5? "(Active)" : "(Inactive)");
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return false;
        return true;
    }
}
class DecreaseAbilityCooldowns extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount/100;
        boughtTier2Upgrades[index]=1;
        
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    
    calculate(type, otherInfo){
        if(type==="abilityActivated"){
            otherInfo.ability.cooldown*=this.amount;
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(player.abilities.length>0)return true;
        return false;
    }
}
class HealWhenAbilityUsed extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        boughtTier2Upgrades[index]=1;
        
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    
    calculate(type, otherInfo){
        if(type==="abilityActivated"){
            player.Heal(this.amount, gameState.floatingObjects);
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return false;
        if(gamemode==4 || gamemode==9)return false;
        if(player.abilities.length>0)return true;
        return false;
    }
}
class ScalingMaxHealth extends Upgrade{
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.threshold=amount;
        this.damageTaken=0;
        this.currentAmount=0;
        boughtTier2Upgrades[index]=1;
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
        player.maxHealth-=this.currentAmount;
        player.health=Math.min(player.health, player.maxHealth);
    }
    calculate(type, otherInfo){
        if(type==="takeDamage"){
            this.damageTaken+=otherInfo.damage;
            if(this.damageTaken>this.threshold){
                this.damageTaken-=this.threshold;
                this.currentAmount++;
                player.maxHealth++;
                player.health++;
            }
        }
    }
    getName(){
        return `+${this.currentAmount}${this.name.slice(2)}`;
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==6)return false;
        if(gamemode==4 || gamemode==9)return false;
        return true;
    }
}
class MakeFireProjectilesPermanent extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        boughtTier2Upgrades[index]=1;
        
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    
    calculate(type, otherInfo){
        if(type==="bulletCreated"){
            if(otherInfo.bullet instanceof PlayerFire){
                otherInfo.bullet.timer=10000;
            }
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return true;
        return false;
    }
}
class IceBulletsLeaveTrails extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        boughtTier2Upgrades[index]=1;
        
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    
    calculate(type, otherInfo){
        if(type==="bulletCreated"){
            if(otherInfo.bullet instanceof FrostBullet){
                otherInfo.bullet.leaveIcyTrails=true;
            }
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==4)return true;
        return false;
    }
}
class RegenerateWhenLowSouls extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        boughtTier2Upgrades[index]=1;
        
    }
    remove(){
        boughtTier2Upgrades[this.index]=0;
    }
    
    calculate(type, otherInfo){
        if(type==="framePassed"){
            if(player.summonQueue.length<=this.amount){
                player.statusEffects.regeneration=Math.max(player.statusEffects.regeneration, 1);
            }
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==5)return true;
        return false;
    }
}
class GainBoltsWithTowerKills extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        
    }
    remove(){
    }
    
    calculate(type, otherInfo){
        if(type==="enemyKilled"){
            console.log(otherInfo.enemy);
            if(!(otherInfo.enemy.killCredit instanceof BuilderPlayer)){
                player.boltCount+=this.amount;
                player.boltCount=Math.floor(player.boltCount*100)/100;
            }
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==7)return true;
        return false;
    }
}
class IncreaseDamageWhenStill extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        boughtTier2Upgrades[index]+=0.5;
    }
    remove(){
        boughtTier2Upgrades[this.index]-=0.5;
    }
    
    calculate(type, otherInfo){
        if(type==="dealDamage"){
            if(player.inputs.up==false && player.inputs.down==false && player.inputs.left==false && player.inputs.right==false){
                otherInfo.damage*=1.5;
            }
        }
    }
}
class IncreasePierce extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        boughtUpgrades[index]+=0.5;
    }
    remove(){
        boughtUpgrades[this.index]-=0.5;
    }
    
    calculate(type, otherInfo){
        if(type==="createBullet"){
            otherInfo.bullet.pierce*=this.amount;
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==8)return false;
        return true;
    }
}
class InfinitePierce extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        boughtTier2Upgrades[index]+=1;
    }
    remove(){
        boughtTier2Upgrades[index]-=1;
    }
    
    calculate(type, otherInfo){
        if(type==="createBullet"){
            otherInfo.bullet.pierce*=67;
        }
        else if(type==="dealDamage"){
            otherInfo.damage*=this.amount;
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        if(chosenCharacter==8)return false;
        return true;
    }
}
class AddBossCollisionDamage extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
    }
    remove(){
    }
    
    calculate(type, otherInfo){
        if(type==="takeDamage"){
            if(otherInfo.bullet.isBoss==true){
                otherInfo.bullet.takeDamage(this.amount, player, gameState);
            }
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false
        return true;
    }
}
class GainXPOnDamageTaken extends Upgrade{
    
    constructor(index, amount, text, tier){
        super(index, text, tier);
        this.amount=amount;
        player.boughtUpgrades[index]+=1;
    }
    remove(){
        player.boughtUpgrades[index]-=1;
    }
    
    calculate(type, otherInfo){
        if(type==="takeDamageAfter"){
            player.GainXP(otherInfo.damage*20);
        }
    }
    static checkUnlockConditions(tier, index){
        if(super.checkUnlockConditions(tier, index)==false)return false;
        if(gamemode==4 || gamemode==6)return false;
        return true;
    }
}