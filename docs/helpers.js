

var delay = ms => new Promise(resolve => setTimeout(resolve, ms));

document.addEventListener("mousemove", (e)=>{
    mouseX=e.clientX;
    mouseY=e.clientY;
})
document.addEventListener("keydown", (e)=>{ 
    if(typeof window === "undefined")return;
    if(currentPage=="gamePage"){
        let key=e.key.toLowerCase();
        if(key==controls["up"]){
            player.inputs.up=true;
        }
        if(key==controls["left"]){
            player.inputs.left=true;
        }
        if(key==controls["right"]){
            player.inputs.right=true;
        }
        if(key==controls["down"]){
            player.inputs.down=true;
        }
        if(key==controls["levelUp"]){
            if(gamemode==100)return;
            player.currentExp+=1000000;
        }
        if(key==controls["skipWave"]){
            [gameState.isBossWave, gameState.bossesLeft, gameState.currentWave, gameState.SCALE] = ChangeWave(gameState);
        }
        if(key==controls["dealDamage"]){
            for(let i=0;i<gameState.enemies.length;i++){
                gameState.enemies[i].takeDamage(2000, new Bullet(1,1,2000, player), gameState);
            }
        }
        if(key=='l'){
            player.killedBoss=true;
            changePage("upgradePage", false, player);
        }
        if(key==controls["ability1"] && player.abilities.length>0){
            player.inputs.ability1=true;
        }
        if(key==controls["ability2"] && player.abilities.length>1){
            player.inputs.ability2=true;
        }
        if(key==controls["ability3"] && player.abilities.length>2){
            player.inputs.ability3=true;
        }
        if(key==controls["ability4"] && player.abilities.length>3){
            player.inputs.ability4=true;
        }
        if(key==controls["ability5"] && player.abilities.length>4){
            player.inputs.ability5=true;
        }
        if(e.key=="Escape" && gamemode==0){
            EndTutorial();
        }
        if (['w', 'a', 's', 'd'].includes(key)) {
            e.preventDefault();
        }
    }
    if(controlBeingToggled!=""){
        //console.log(e.key.toLowerCase()+" "+Object.values(controls)+" "+(e.key.toLowerCase() in Object.values(controls)))
        if(Object.values(controls).includes(e.key.toLowerCase()) && controls[controlBeingToggled]!=e.key.toLowerCase()){
            document.getElementById(controlBeingToggled+"ControlButton").innerText="Key already used"
        }
        else if(e.key.toLowerCase()=="escape"){
            controls[controlBeingToggled]="N/A";
            document.getElementById(controlBeingToggled+"ControlButton").innerText="N/A";
        }
        else{
            controls[controlBeingToggled]=e.key.toLowerCase();
            document.getElementById(controlBeingToggled+"ControlButton").innerText=e.key.toUpperCase();
        }
        controlBeingToggled="";
    }
        
})
async function EndTutorial(){

    gameOver = true;
    await delay(100);
    ctx.strokeStyle = 'white';
    canvas.style.display = "none";
    if(healthBar){
        healthBar.image1.remove();
        healthBar.image2.remove();
    }
    if(levellingBar){
        levellingBar.image1.remove();
        levellingBar.image2.remove();
    }
    if(document.getElementById("waveText")){
        document.getElementById("waveText").remove()
    }
    if(document.getElementById("tutorialText"))document.getElementById("tutorialText").innerText="";

    for(let i=0;i<playerAbilities.length;i++){
        playerAbilities[i].indicator.text.remove();
        playerAbilities[i].image.remove();
        if(playerAbilities[i].counterText){
            playerAbilities[i].counterText.text.remove();    
        }
    }
    
    chosenCharacter=0;
    let descriptionText=document.getElementById("descriptionText");
    
    descriptionText.innerText="";
    list = document.querySelectorAll('[id$="Player"]');
    for (let i = 0; i < list.length; i++) {
        list[i].style.border = "";
    }
    document.getElementById("startButton").disabled = true; 

    ChangePage("IntroPage", true);
}

document.addEventListener("keyup", (e)=>{
    if(typeof window ==="undefined" || gamemode==100)return;
    let key=e.key.toLowerCase();
    if(currentPage=="gamePage" || currentPage=="upgradePage" || currentPage=="newEnemyPage"){

        if(key==controls["up"]){
            player.inputs.up=false;
        }
        else if(key==controls["left"]){
            player.inputs.left=false;
        }
        else if(key==controls["right"]){
            player.inputs.right=false;
        }
        else if(key==controls["down"]){
            player.inputs.down=false;
        }
        if(key==controls["ability1"] && player.abilities.length>0){
            player.inputs.ability1=false;
        }
        if(key==controls["ability2"] && player.abilities.length>1){
            player.inputs.ability2=false;
        }
        if(key==controls["ability3"] && player.abilities.length>2){
            player.inputs.ability3=false;
        }
        if(key==controls["ability4"] && player.abilities.length>3){
            player.inputs.ability4=false;
        }
        if(key==controls["ability5"] && player.abilities.length>4){
            player.inputs.ability5=false;
        }
        if(currentPage!="upgradePage" && (key=="escape" || key==controls.pause2)){
            ChangePage("pausePage",false);
        }
    }
        
})
window.addEventListener("resize", () => {
    const scale = Math.min(window.innerWidth / 1536, window.innerHeight / 695);
    canvas.style.width = `${1536 * scale}px`;
    canvas.style.height = `${695 * scale}px`;
});
function SaveAndExit(){
    // localStorage.setItem("currentGamestate", JSON.stringify(gameState));
    // localStorage.setItem("currentPlayer", JSON.stringify(player));
    EndTutorial();
}


function MisprintRandom(){
    let value= Math.pow(Math.random(),2*Math.log(misprintValue))*(misprintValue-1/misprintValue)+1/misprintValue;
    return value;
}
function RPGScaling(){
    let value=Math.sqrt(Math.abs((player.x-1000)*(player.x-1000))+Math.abs((player.y-550)*(player.y-550)))/6500+1;
    return value;
}
function addRemoveButton(text, index){
    list = document.querySelectorAll('[id="inventoryDisplay"]');
    for (let i = 0; i < list.length; i++) {
        list[i].style.border="";
    }
    text.style.border="5px solid red";
    let button=document.createElement("button");
    button.style.backgroundColor='#1aa7c4'
    button.style.position='absolute';
    button.style.left="90%";
    button.style.transform=`translateX(-50%)`;
    button.style.top=`7%`;
    button.style.width=`15%`;
    button.style.height=`10%`;
    button.style.zIndex=`5`;
    button.style.fontSize=`150%`;
    button.style.fontFamily='black ops one'
    button.style.textAlign='center';
    button.id="inventoryDisplay";
    button.textContent="Remove";
    button.onmouseout=function(event){
        button.style.backgroundColor='#1aa7c4'
    }
    button.onmouseover=function(event){
        button.style.backgroundColor='#1090aa'
    }
    button.addEventListener('click' ,()=>
        removeUpgrade(text, index, button)
    );
    document.body.appendChild(button);    
}
function removeUpgrade(text, index, button){
    player.inventory[index].remove();
    player.inventory.splice(index, 1);
    text.remove();
    button.remove();
    
    list = document.querySelectorAll('[id="inventoryDisplay"]');
    for (let i = 0; i < list.length; i++) {
        list[i].remove();
    }
    player.calculateUpgrades("upgradeRemoved");
    player.displayInventory();
}
function setButtonInfo(button, left, top, width, height, backgroundColor, fontSize, fontFamily, id, innerText){
    button.style.left=left;
    button.style.top=top;
    button.style.width=width;
    button.style.height=height;
    button.style.backgroundColor=backgroundColor;
    button.style.fontSize=fontSize;
    button.style.fontFamily=fontFamily;
    button.id=id;
    button.innerText=innerText;
    button.style.zIndex=3;
    button.style.position="absolute";
    button.style.transform="translateX(-50%)";
}
function createUpgradeButton(button, left, top, id, value, hoverColor, normalColor){
    button.onmouseover=function(event){
        button.style.backgroundColor=hoverColor;
    }
    button.onmouseout=function(event){
        button.style.backgroundColor=normalColor;
    }
    setButtonInfo(button, left, top, "15%", "30%", normalColor, "150%", "black ops one", id, value)
    
}
function rollTier2UpgradeOdds(){
    if(gameState.currentWave<=3)return false;
    let randomNum=Math.random();
    if(player.RPGCollectables.omenGlobe==true)randomNum/=1.5;
    if(randomNum<Math.min(0.5,gameState.currentWave*0.075-0.225)){
        return true;
    }
    return false;
}
function checkMisprint(value, tier, number){
    
    if(tier==1 && typeof window !== "undefined" && gamemode==7 && UPGRADES[number].upgradeObject!==GiveAbility){
        value*=MisprintRandom();
        value=Math.round(value*100)/100;
    }
    if(tier==2 && typeof window !== "undefined" && gamemode==7 && TIER2UPGRADES[number].upgradeObject!==GiveBossAbility){
        value*=MisprintRandom();
        value=Math.round(value*100)/100;
    }
    return value;
}