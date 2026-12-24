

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

//completely stolen from stackoverflow :D
// Helpers
const toRadians = (degrees) => degrees * Math.PI / 180;
const toDegrees = (radians) => radians * 180 / Math.PI;

// .1 - .3 > -0.19999999999999998
// fixFloat(.1 - .3) > -0.2
const fixFloat = (number, precision=Math.log10(1/Number.EPSILON)) => number ? parseFloat(number.toFixed(precision)) : 0;


// Utils
class Vector {
  constructor({x=0,y=0}={}) {
    this.x = x;
    this.y = y;
  }


  get magnitude() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  // Add(5)
  // Add(Vector)
  // Add({x, y})
  Add(factor) {
    const f = typeof factor === 'object'
      ? { x:0, y:0, ...factor}
      : {x:factor, y:factor}
    return new Vector({
      x: this.x + f.x,
      y: this.y + f.y,
    })
  }

  Minus(factor) {
    const f = typeof factor === 'object'
      ? { x:0, y:0, ...factor}
      : {x:factor, y:factor}
    return new Vector({
      x: this.x - f.x,
      y: this.y - f.y,
    })
  }

  // Multiply(5)
  // Multiply(Vector)
  // Multiply({x, y})
  Multiply(factor) {

    // @LATER: Use an helper in order to transform `factor`
    //  into a Vector of same Dimensions than this
    const f = typeof factor === 'object'
      ? { x:0, y:0, ...factor}
      : {x:factor, y:factor}

    return new Vector({
      x: this.x * f.x,
      y: this.y * f.y,
    })
  }

  Rotate(theta) {
    // https://en.wikipedia.org/wiki/Rotation_matrix#In_two_dimensions
    return new Vector({
      x: this.x * Math.cos(theta) - this.y * Math.sin(theta),
      y: this.x * Math.sin(theta) + this.y * Math.cos(theta),
    });
  }


  // Todo: Use scalar product

  Project(line) {
    let dotvalue = line.direction.x * (this.x - line.origin.x)
      + line.direction.y * (this.y - line.origin.y);

    return new Vector({
      x: line.origin.x + line.direction.x * dotvalue,
      y: line.origin.y + line.direction.y * dotvalue,
    })
  }
}

class Line {
  constructor({x=0,y=0, dx=0, dy=0}) {
    this.origin = new Vector({x,y});
    this.direction = new Vector({x:dx,y:dy});
  }
}
class Rect {
  constructor(
    x=0, y=0, w=10, h=10,
    // 0 is Horizontal to right (following OX) - Rotate clockwise
    theta=null, angle=0, // theta (rad) or angle (deg)
    rgb='0,0,0'
  ) {
    this.center = new Vector({x,y});
    this.size = new Vector({x:w,y:h});
    this.theta = theta || toRadians(angle);
    this.rgb = rgb;
  }

  getAxis() {
    const OX = new Vector({x:1, y:0});
    const OY = new Vector({x:0, y:1});
    const RX = OX.Rotate(this.theta);
    const RY = OY.Rotate(this.theta);
    return [
      new Line({...this.center, dx: RX.x, dy: RX.y}),
      new Line({...this.center, dx: RY.x, dy: RY.y}),
    ];
  }

  getCorners() {
    const axis = this.getAxis();
    const RX = axis[0].direction.Multiply(this.size.x/2);
    const RY = axis[1].direction.Multiply(this.size.y/2);
    return [
      this.center.Add(RX).Add(RY),
      this.center.Add(RX).Add(RY.Multiply(-1)),
      this.center.Add(RX.Multiply(-1)).Add(RY.Multiply(-1)),
      this.center.Add(RX.Multiply(-1)).Add(RY),
    ]
  }
}

const rotateRect = (rect) => {
  if (rect.speed) {
    rect.angle += rect.speed / Settings.get('FPS');
  }
  rect.angle %= 360;
  return rect;
};

const isRectCollide = (rectA, rectB) => {
  
  
  return isProjectionCollide({rect: rectA, onRect: rectB})
   && isProjectionCollide({rect: rectB, onRect: rectA});
};

const isProjectionCollide = ({rect, onRect}) => {
  const lines = onRect.getAxis();
  const corners = rect.getCorners();

  let isCollide = true;
  lines.forEach((line, dimension) => {
    let futhers = {min:null, max:null};
    // Size of onRect half size on line direction
    const rectHalfSize = (dimension === 0 ? onRect.size.x : onRect.size.y) / 2;
    corners.forEach(corner => {
      const projected = corner.Project(line);
      const CP = projected.Minus(onRect.center);
      // Sign: Same directon of OnRect axis : true.
      const sign = (CP.x * line.direction.x) + (CP.y * line.direction.y) > 0;
      const signedDistance = CP.magnitude * (sign ? 1 : -1);

      if (!futhers.min || futhers.min.signedDistance > signedDistance) {
        futhers.min = {signedDistance, corner, projected};
      }
      if (!futhers.max || futhers.max.signedDistance < signedDistance) {
        futhers.max = {signedDistance, corner, projected};
      }
    });
    if (!(futhers.min.signedDistance < 0 && futhers.max.signedDistance > 0
      || Math.abs(futhers.min.signedDistance) < rectHalfSize
      || Math.abs(futhers.max.signedDistance) < rectHalfSize)) {
        isCollide = false;
      }
  });
  return isCollide;
};