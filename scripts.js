const boardCanvas = document.querySelector('canvas');
const ctx = boardCanvas.getContext('2d');

let previewCTX = [];
let previewCanvas = [];

previewCanvas.push( document.getElementById("piece-preview-one") );
previewCTX.push( previewCanvas[0].getContext("2d") );

previewCanvas.push( document.getElementById("piece-preview-two") );
previewCTX.push( previewCanvas[1].getContext("2d") );

previewCanvas.push( document.getElementById("piece-preview-three") );
previewCTX.push( previewCanvas[2].getContext("2d") );

previewCanvas.push( document.getElementById("holding-cell") );
previewCTX.push( previewCanvas[3].getContext("2d") );

previewCanvas.push( boardCanvas );

//console.table(previewCanvas);


/* --------------- Define Global Variables --------------- */
let nGameScore = 0;
let nLastMilestone = 0;
let highScoreArray = [];

let gameOverFlag = false;

const SQSIZE = 30;          //square size - next version this could vary depending on the window size
const PREVSQSIZE = 20;
const BOARDCOLS = 10;       //number of comlumns - x axis
const BOARDROWS = 20;       //number of rows - y axis

//this is an array the represents the logical game board
//let boardArray = Array.from( Array(BOARDCOLS), () => new Array(BOARDROWS) );
let boardArray = Array.from({ length:BOARDCOLS }, () => 
     Array.from({ length:BOARDROWS }, () => 0)
);


//this is just a helper furnction to show the array in the correct orintation in the console -- remove for production version
function transposeArray(array) {
  return array[0].map((_, colIndex) => array.map(row => row[colIndex]));
}


//this object holds the colors of the tetris pieces
const oColor = {
     r: 'red',
     b: 'blue',
     g: 'green',
     y: 'yellow',
     o: 'orange',
     p: 'purple',
     d: 'deeppink'
};

//this hold the type or shape of each of the tetris pieces
const oPieceNames = {
    z: aPieceTypeZ,
    s: aPieceTypeS,
    j: aPieceTypeJ,
    t: aPieceTypeT,
    l: aPieceTypeL,
    i: aPieceTypeI,
    o: aPieceTypeO
};

let nShadowX = 0;
let nShadowY = 0;

/* --------------- FUNCTION DEFINITIONS START HERE ---------------------------- */

function fnIntialize() {
}

function fnDrawSquare( nCol, nRow, fillColor = 'white', strokeColor = 'lightgray' ) {
     ctx.strokeStyle = 'lightgray';
     ctx.strokeRect( nCol*SQSIZE, nRow*SQSIZE, SQSIZE, SQSIZE );
     ctx.strokeStyle = strokeColor;
     ctx.fillStyle = fillColor;
     ctx.fillRect( nCol*SQSIZE, nRow*SQSIZE, SQSIZE, SQSIZE );
     ctx.strokeRect( nCol*SQSIZE, nRow*SQSIZE, SQSIZE, SQSIZE );
}

function fnUpdateBoard() {
     let blockColor = 0;
     let blockFill = 'black';

     for( let nCol = 0; nCol < boardArray.length; nCol++ ) {
          //for testing purposes
          //boardArray[nCol][15] = 'g';

          for ( let nRow = 0; nRow < boardArray[0].length; nRow++ ) {

               if( boardArray[nCol][nRow] !== 0 ) {
                    blockColor = boardArray[nCol][nRow];
                    blockFill = oColor[blockColor];
                    fnDrawSquare( nCol, nRow, blockFill, 'black')
               } else {
                    fnDrawSquare( nCol, nRow );
               }
          }
     }
}

class PieceObject {
     constructor( pieceType, pieceColor, xPos = 3 ) {
          this.pieceType = pieceType;
          //this.pieceType = 'i';
          this.pieceOrient = 0;
          this.activePiece = oPieceNames[this.pieceType];
          this.pieceColor = pieceColor;
          //this.pieceColor = 'r';
          this.xPos = xPos;
          this.yPos = parseInt( oPieceNames[pieceType][this.pieceOrient].length * -1 );
        
          //convert the 1s in the Piece Array to the letter of there color
          //try to get the states or orientations of each piece separately
          for( let nState = 0; nState < this.activePiece.length; nState++ ) {
               for( let nRow = 0; nRow < this.activePiece[nState].length; nRow++ ) {
                    for( let nCol = 0; nCol < this.activePiece[nState][nRow].length; nCol++ ) {
                         if( this.activePiece[nState][nRow][nCol] === 1 ){
                              this.activePiece[nState][nRow][nCol] = this.pieceColor;
                         }
                    }
               }
          }
     }

     /* --------- PieceObject Methods --------- */
     UpDatePiece( Action = 'draw'){
          for( let nRow = 0; nRow < this.activePiece[this.pieceOrient].length; nRow++ ) {
               for( let nCol = 0; nCol < this.activePiece[this.pieceOrient][nRow].length; nCol++ ) {
                    //will draw only the occupied squares in the array for the that piece
                    //this draws the piece on the screen
                    if( this.activePiece[this.pieceOrient][nRow][nCol] != 0 ) {
                         // ******** need to add this.yPos to nRow so that the piece starts off the screen ********
                         let curXPos = nCol + this.xPos;
                         let curYPos = nRow + this.yPos;

                         //if the UpDatePice function is suppose to draw then it put the color in otherwise it will be set the erase and the color portion of the piece will be set to white and gray stroke
                         if( Action == 'draw') {
                              fnDrawSquare( curXPos, curYPos, oColor[this.pieceColor], 'black');
                         }

                         if( Action == 'erase') {
                              //this means we are to erase to piece so set the color of the square to white and the stroke to lightgray
                              fnDrawSquare( curXPos, curYPos );
                         }                         
                    } 
               }
          }

          //**************debugging in console to show me the array */
          /*let transposedBoard = transposeArray(boardArray);
          console.table(transposedBoard);  // Transposed view (rows as rows, columns as columns)*/
     }

     //move the piece down by incrementing the y position but first check if the move is possible
     MovePiece( szDirection ){
          if( szDirection === 'down') {
               //Erase the shadow before moving the piece
               fnDrawShadow( nShadowX, nShadowY, 'erase' );

               // Redraw the board for every move of a piece
               fnUpdateBoard();

               this.UpDatePiece( 'erase' );
               if( !this.CollisionCheck( 0, 1 ) ){
                    this.yPos++;
                    this.UpDatePiece( 'draw' );
               }
               else {
                    this.UpDatePiece( 'draw' );
               }

               //Draw the shadow of the landing position after this move
                    //console.log(`moving down`);
                    fnLandingShadow();
               
               //let transposedBoard = transposeArray(boardArray);
               //console.table(transposedBoard);  // Transposed view (rows as rows, columns as columns)
          }

          if( szDirection === 'left') {
               //Erase the shadow before moving the piece
               fnDrawShadow( nShadowX, nShadowY, 'erase' );

               // Redraw the board for every move of a piece
               fnUpdateBoard();

               this.UpDatePiece( 'erase' );
               if( !this.CollisionCheck( -1, 0 ) ){
                    this.xPos--;
                    this.UpDatePiece( 'draw' );                    
               }
               else {
                    this.UpDatePiece( 'draw' );
               }

               //Draw the shadow of the landing position after this move
                    //console.log(`moving to the left`);
                    fnLandingShadow();
          }

          if( szDirection === 'right') {
               //Erase the shadow before moving the piece
               fnDrawShadow( nShadowX, nShadowY, 'erase' );

               // Redraw the board for every move of a piece
               fnUpdateBoard();

               this.UpDatePiece( 'erase' );
               if( !this.CollisionCheck( 1, 0 ) ){
                    this.xPos++;
                    this.UpDatePiece( 'draw' );
               }
               else {
                    this.UpDatePiece( 'draw' );
               }

               //Draw the shadow of the landing position after this move
                    //console.log(`moving to the right`);
                    fnLandingShadow();
          }

          if( szDirection === 'CCW') {
               //Erase the shadow before rotation the piece
               fnDrawShadow( nShadowX, nShadowY, 'erase' );

               // Redraw the board for every move of a piece
               fnUpdateBoard();

              let nNewState = this.pieceOrient;
              nNewState--;
              
              if( nNewState < 0 ){
               nNewState = this.activePiece.length - 1;
              }

              this.UpDatePiece( 'erase' );              
              if( !this.RotateCollision( nNewState ) ){
                    this.pieceOrient = nNewState;
                    this.UpDatePiece( 'draw' );
               }
               else {
                    this.UpDatePiece( 'draw' );
               }

               //Draw the shadow of the landing position after this move
                    //console.log(`sipping counter-clockwise`);
                    fnLandingShadow();
          }

          if( szDirection === 'CW') {
               //Erase the shadow before rotation the piece
               fnDrawShadow( nShadowX, nShadowY, 'erase' );

               // Redraw the board for every move of a piece
               fnUpdateBoard();

              let nNewState = this.pieceOrient;
              nNewState++;
              
              if( nNewState > this.activePiece.length - 1 ){
               nNewState =  0;
              }

              this.UpDatePiece( 'erase' );
              if( !this.RotateCollision( nNewState ) ){
                    this.pieceOrient = nNewState;
                    this.UpDatePiece( 'draw' );
               }
               else {
                    this.UpDatePiece( 'draw' );
               }

               //Draw the shadow of the landing position after this move
                    //console.log(`sipping clockwise`);
                    fnLandingShadow();
          }
     }        

     CollisionCheck( nAdjustX, nAdjustY ) {
          let bCollisionFlag = false;

          //console.log(`Checking for linear collision`)

          for( let nPieceRow = 0; nPieceRow < this.activePiece[this.pieceOrient].length; nPieceRow++ ) {
               for( let nPieceCol = 0; nPieceCol < this.activePiece[this.pieceOrient][nPieceRow].length; nPieceCol++ ){

                    if( this.activePiece[this.pieceOrient][nPieceRow][nPieceCol] !== 0 ) {
                         //find the xPos and yPos on the board of the the colored block
                         let newX = this.xPos + nPieceCol + nAdjustX;                         
                         let newY = this.yPos + nPieceRow + nAdjustY;
                         
                         //determine if it is out of bounds to the left right or bottom
                         if( newX < 0 || newX >= BOARDCOLS || newY >= BOARDROWS ) {
                              bCollisionFlag = true;
                         }  
                         else {
                              //check to ensure that new position isn't already filled with colored blocks
                              if( newY >= 0 && boardArray[newX][newY] !== 0 ) {
                                   bCollisionFlag = true;
                                   //console.log(`piece on piece collision detected`);
                              }
                         }
                    }                    
               }
          }

          return bCollisionFlag;
     }

     RotateCollision( nAdjustRot ) {
          let bCollisionFlag = false;

          //check to see if any part of the figure is out of bounds when it rotates
          //start by rotating the piece either by -1 or by 1 in the orientation array but don't draw it 
          //it has already been erased in the movePiece method that called this

          let tempOrient = this.pieceOrient;
          this.pieceOrient = nAdjustRot;

          //loop through and examine each of the color squares to see if they are in bounds
          for( let nPieceRow = 0; nPieceRow < this.activePiece[this.pieceOrient].length; nPieceRow++ ) {
               for( let nPieceCol = 0; nPieceCol < this.activePiece[this.pieceOrient][nPieceRow].length; nPieceCol++ ) {
                    //is the square we are looking at colored if it is where is it on the board
                    if( this.activePiece[this.pieceOrient][nPieceRow][nPieceCol] !== 0 ) {
                         let futureX = this.xPos + nPieceCol;

                         //check to see if it is off the right or left side of the board
                         if( futureX < 0 ) {
                              //console.log(`spun off the LEFT side`);
                              this.xPos = 0;
                         }
                         if( futureX >= BOARDCOLS ){
                              //console.log(`spun off the RIGHT side`);
                              this.xPos = BOARDCOLS - Math.trunc( this.activePiece[this.pieceOrient].length );
                         }

                         //check to see if we going to over lap with any color sqaures
                         //first find out on the board were we would be
                         let newX = this.xPos + nPieceCol;                         
                         let newY = this.yPos + nPieceRow;
                         //check to see if the piece has touched another piece 
                         if( newX > 0 && newX < boardArray.length ) {
                              if( boardArray[newX][newY] !== 0 ) {
                                   //console.log(`spun INTO another piece`);
                                   this.pieceOrient = tempOrient;
                                   bCollisionFlag = true;
                              }
                         }
                    }
               }
          }
          return bCollisionFlag;             
     } 
     
     CheckLock(){          
          let bLockedFlag = false;

          //console.log(`Entered checklock function`)
          //check to see if the piece should be lock in place if it reached the bottom or has run into a previous piece
          for( let nPieceRow = 0; nPieceRow < this.activePiece[this.pieceOrient].length; nPieceRow++ ) {
               for( let nPieceCol = 0; nPieceCol < this.activePiece[this.pieceOrient][nPieceRow].length; nPieceCol++ ){
                    //go through the tetermino array and check the posistion of each colored block
                    if( this.activePiece[this.pieceOrient][nPieceRow][nPieceCol] !== 0 ){
                         let newX = this.xPos + nPieceCol;
                         let newY = this.yPos + nPieceRow;

                         //if any of the color pieces are at the bottom or next to a colored block lock the piece
                         if( newY === ( BOARDROWS - 1 ) ){
                              //lock the piece to board
                              //console.log(`Send At bottom - lock piece`);
                              bLockedFlag = true;
                         }else {
                                   //console.log('xPos:', this.xPos, 'boardArray.length:', boardArray.length);
                                   //console.log(`Piece Position X = ${this.xPos} , Y = ${newY}`);
                              //check to ensure that new position isn't already filled with colored blocks
                              if( ( newY + 1 ) < BOARDROWS ){
                                   if( newY >= 0 && boardArray[newX][newY + 1] !== 0 ) {
                                   bLockedFlag = true;
                                   //console.log(`Send Lock Piece - have hit a previouse piece`);
                                   }
                              }                              
                         }                         
                    }   
               }
          }
          //return a flag value so that caller knows the piece has been locked down and genrates a new piece
          return bLockedFlag;
     }

     LockPiece(){
          let nLockLocation = -1; //not a global anymore

          //console.log(`LOCKING DOWN PIECE`);
          for( let nRow = 0; nRow < this.activePiece[this.pieceOrient].length; nRow++ ) {
               for( let nCol = 0; nCol < this.activePiece[this.pieceOrient][nRow].length; nCol++ ) {
                    if( this.activePiece[this.pieceOrient][nRow][nCol] != 0 ) {
                         // ******** need to add this.yPos to nRow so that the piece starts off the screen ********
                         let curXPos = nCol + this.xPos;
                         let curYPos = nRow + this.yPos;
                    
                         if( 
                              curXPos >= 0 && curXPos < BOARDCOLS &&
                              curYPos >= 0 && curYPos < BOARDROWS 
                         ){
                              boardArray[curXPos][curYPos] = this.pieceColor;
                              //this global will be used to check if the row is complete based on where we locked the piece down
                              nLockLocation = curYPos;
                              //console.log(`Locking Locked Position = ${nLockLocation}`);
                         }
                    }
               }
          }
          return nLockLocation;
     }

     DetermineThickness(){
          let nRowHasColor = 0;
          let colColorFlag = false;

          for( let nRow = 0; nRow < this.activePiece[this.pieceOrient].length; nRow++ ) {
               for( let nCol = 0; nCol < this.activePiece[this.pieceOrient][nRow].length; nCol++ ) {
                    //will draw only the occupied squares in the array for the that piece
                    //this draws the piece on the screen
                    if( this.activePiece[this.pieceOrient][nRow][nCol] != 0 ) {
                         colColorFlag = true;
                    }
               }

               if( colColorFlag === true ){
                    nRowHasColor++;
               }

               colColorFlag = false;
          }
          
          return nRowHasColor;
     }
}

function CreatPiece() {
     let colorKeys = Object.keys(oColor);
     let randomColor = colorKeys[Math.floor( Math.random() * colorKeys.length )];
     //console.log(randomColor);
     //console.log(oColor[randomColor]);

     let pieceKeys = Object.keys(oPieceNames);
     let randomPiece = pieceKeys[Math.floor( Math.random() * pieceKeys.length )];
     //console.log(randomPiece);
     //console.table(oPieceNames[randomPiece][0]);

     let numberCol = boardArray.length;
     let randomCol = Math.floor( Math.random() * ( numberCol - ( oPieceNames[randomPiece][0].length - 1 ) ) );
     //console.log(`Random starting column: ${randomCol}`);

     return new PieceObject( randomPiece, randomColor, randomCol );
}

function fnCheckGameOver( nPieceStopped ){
     AtTopFlag = false;

     //console.log(`ENTERED CHECK GAME OVER FUNCTION currnet piece stopped at ${nPieceStopped}`);
     let nPieceThinkness = curPiece.DetermineThickness();

     //console.log(`Piece thickness = ${nPieceThinkness}`);

     if( nPieceStopped - nPieceThinkness < 0 ){
          AtTopFlag = true
     }

     //console.log(`In fnCheckGameOver flag = ${AtTopFlag}`)
     return AtTopFlag;
}

function fnSaveHighScores(){
     highScoreArray = JSON.parse(localStorage.getItem("highscores")) || [];
     highScoreArray.push( nGameScore );
     highScoreArray.sort(( a, b ) => b - a );
     highScoreArray = highScoreArray.slice( 0, 10 );
     localStorage.setItem("highscores", JSON.stringify(highScoreArray));
}

function fnGetHighSocres(){
     highScoreArray = JSON.parse(localStorage.getItem("highscores")) || [] ;
}

function fnProcessResults() {
     //console.log(`Reached the end of the game`);
     document.getElementById("game-over-overlay").style.visibility = gameOverFlag ? "visible" : "hidden";

     fnGetHighSocres();

     // Get the html container
     const highscoreList = document.getElementById("highscore-list");
     // Clear previous content from last time
     highscoreList.innerHTML = "";
     // Add each score as a list item to the container
     highScoreArray.forEach(( nScoreValue, nIndex ) => {
          const li = document.createElement('li');
          li.textContent = `#${nIndex +1}: ${nScoreValue}`;
          highscoreList.appendChild(li);
     });


     fnSaveHighScores();
}

// ---------------- Flash effect globals (color varies by lines cleared) ----------------
let flashActive = false;
let flashAlpha = 0;                // 0..1 opacity
let flashStartTime = 0;            // when the flash started (rAF timestamp)
let flashDuration = 1;           //  may change per event
let flashStyle = { r: 100, g: 100, b: 100,   duration: 500 }

function fnDrawFlash( curTime ){
     // Overlay the flash if active
     if( flashActive ){
          const elapsedTime = curTime - flashStartTime;

          // Simple linear fade: 0.7 → 0 over flashDuration
          flashAlpha = Math.max(0.7 - (elapsedTime / flashDuration), 0);

          // First redraw the board so we always have a fresh frame
          fnUpdateBoard();

          // Draw the colored overlay with current alpha
          let flashColor = `rgba( ${flashStyle.r}, ${flashStyle.g}, ${flashStyle.b}, ${flashAlpha} )`;

          ctx.fillStyle = flashColor;
          ctx.fillRect( 0, 0, boardCanvas.width, boardCanvas.height );

          //console.log(`flashColor = ${flashColor}, flashAlpha = ${flashAlpha}`);
          //console.log(`flashDuration = ${flashDuration}`);

          if( flashAlpha <= 0 ){
               flashActive = false;     // flash finished as the brightness has been reduced to zero
          }
     }
}

function fnTriggerFlash( nScoreIncrease, CurTime ){
     let nLinesCleared = nScoreIncrease / 10;
     flashStartTime = CurTime;

     //console.log(`Flash function has been triggered`);

     const availableStyles = {
          1: { r: 255, g: 255, b: 0,   duration: 225 },   //yellow
          2: { r: 255, g: 165, b: 0,   duration: 225 },   //orange
          3: { r: 255, g: 100, b: 0,   duration: 250 },   //red-orange
          4: { r: 255, g: 0,   b: 0,   duration: 275 },   //red
          10: { r: 165, g: 66,  b: 115, duration: 300 }    //pinkish
     };

     flashActive = true;

     flashStyle = availableStyles[nLinesCleared] || availableStyles[1];
     flashDuration = flashStyle.duration;
}

function fnRemoveRow( removeRowArray ){
     if( removeRowArray.length > 0 ){
          console.table(removeRowArray);

          for( let nIndex = removeRowArray.length-1; nIndex >= 0; nIndex-- ){
               let nFullRow = removeRowArray[nIndex];

               for( let nRow = nFullRow; nRow > 0; nRow--){
                    for ( let nCol = 0; nCol < BOARDCOLS; nCol++ ){
                         boardArray[nCol][nRow] = boardArray[nCol][nRow-1];
                    }
               }
          }

          //add in values for the first row because they have shifted down and are now not defined
          for( let nCol = 0; nCol < BOARDCOLS; nCol++ ){
               boardArray[nCol][0] = 0;
          }
          
          /*use for each to do each memmeber of remove array but each time go to the top of the grid and move everything down   ...
          check the array to ensure it accuratey reflects any and all gaps*/
     }

     /*let transposedBoard = transposeArray(boardArray);
     console.table(transposedBoard);*/
}

function fnCheckRow( nStartYPos = -1, CurTime ){
     //console.log(`Entered the Check Row function`);
     let nPieceHeight = 4;    //all the pieces are 4 squares high or smaller
     let nFillBlocks = 0;
     let nColorBlocks = 0;
     let nIncreaseScore = 0;
     let CurColor = 'z';
     let PrevColor = CurColor;
     //console.log(`Start Postion ${nStartYPos}`)
     let removeRowArray = new Array();

     if( (nStartYPos - nPieceHeight) >= 0 ){          
          //for( let nColNum = 0; nColNum < BOARDCOLS; nColNum++ )
          for( let nRowNum = nStartYPos; nRowNum > nStartYPos-4; nRowNum--){
               nFillBlocks = 0;
               nColorBlocks = 0;
          
               for( let nColNum = 0; nColNum < BOARDCOLS; nColNum++ ){
                    CurColor = boardArray[nColNum][nRowNum];
                    
                    if( CurColor != 0 ){                         
                         nFillBlocks++;

                         if( CurColor == PrevColor ){
                              nColorBlocks++;
                         }
                         else {
                              nColorBlocks = 1;   //already found the color of the first block for
                              PrevColor = CurColor;
                         }
                    }
               }
               if( nFillBlocks == BOARDCOLS ){
                    nIncreaseScore += 10;
                    removeRowArray.push( nRowNum );
               }
               if( nColorBlocks == BOARDCOLS ){
                    nIncreaseScore += 90;
               }             
          }
          //this will do a flash animation when rows are cleared
          if( nIncreaseScore > 0 ){
               // Add a flash to make the user think it is cool
               fnTriggerFlash( nIncreaseScore, CurTime );

               // Remove the filled rows that have been added to the score
               fnRemoveRow( removeRowArray );
          } 
     }
     return nIncreaseScore;
}

function fnDrawShadow( nShadowX, nShadowY, szOperation = 'draw' ){
     for( let nRow = 0; nRow < curPiece.activePiece[curPiece.pieceOrient].length; nRow++ ) {
          for( let nCol = 0; nCol < curPiece.activePiece[curPiece.pieceOrient][nRow].length; nCol++ ) {
               //will draw only the occupied squares in the array for the that piece
               //this draws the piece on the screen
               if( curPiece.activePiece[curPiece.pieceOrient][nRow][nCol] !== 0 ) {
                    // ******** need to add this.yPos to nRow so that the piece starts off the screen ********
                    let curXPos = nCol + nShadowX;
                    let curYPos = nRow + nShadowY;

                    if( szOperation == 'erase') {
                         //this means we are to erase to piece so set the color of the square to white and the stroke to lightgray
                         fnDrawSquare( curXPos, curYPos );
                    }

                    if( curPiece.activePiece[curPiece.pieceOrient][nRow][nCol-1] === 0  && 
                         nShadowX === 0 ){
                              curXPos = 0;
                         }

                    //if the UpDatePice function is suppose to draw then it put the color in otherwise it will be set the erase and the color portion of the piece will be set to white and gray stroke
                    if( szOperation == 'draw') {
                         //fnDrawSquare( curXPos, curYPos, oColor[this.pieceColor], 'black');
                         fnDrawSquare( curXPos, curYPos, 'lightpink', 'gray');
                    }                                  
               } 
          }
     }
}

//Purpose is to creeate a shadow (low alpha) version of the piece at the place where it would land at this time
function fnLandingShadow(){
     //use the xPos to determine where the piece will hit the bottom or locked piece - move down the board checking for the bottom or pre locked piece
     for( let nBoardRow = 4; nBoardRow < BOARDROWS; nBoardRow++ ){
          let locationArray = fnProcessPieceCollisions( nBoardRow );

          if( locationArray[0] >= 0 && locationArray[1] >= 0 ){
               nShadowX = locationArray[0];   //x-position to draw the shadow
               nShadowY = locationArray[1];   //y-position to draw the shadow

               //break out of loop as we have the location values we need
               break;
          }       
         //console.log(`BoardRow = ${nBoardRow}`);
     }
     //console.log(`Out side loop ++++ Draw shadow at ( ${nShadowX}, ${nShadowY})`);
     fnDrawShadow( nShadowX, nShadowY, 'draw' );
}

function fnProcessPieceCollisions( nBoardRow ){
     //loop through both demensions of the piece array and check for collisions
     for( let nPieceRow = 0; nPieceRow < curPiece.activePiece[curPiece.pieceOrient].length; nPieceRow++ ) {
          for( let nPieceCol = 0; nPieceCol < curPiece.activePiece[curPiece.pieceOrient][nPieceRow].length; nPieceCol++ ){
               //only perform checks for the colored blocks of the current piece
               if( curPiece.activePiece[curPiece.pieceOrient][nPieceRow][nPieceCol] !== 0 ) {
                    //find the xPos and yPos on the board of the the colored block
                    let blockLocationX = curPiece.xPos + nPieceCol;
                    let blockLocationY = curPiece.yPos + nPieceRow;

                    let boardLocationY = blockLocationY + nBoardRow;

                    //console.log(`block-x = ${blockLocationX}, block-y = ${blockLocationY}, BOARD-y = ${boardLocationY}`);

                    if( boardLocationY >= BOARDROWS ){
                         //console.log(`we seem to be at the bottom`);
                         let nLeft = curPiece.xPos;
                         let nTop = 19 - curPiece.activePiece[curPiece.pieceOrient][nPieceRow].length;
                         
                         //break loop and return shadows x and y positions
                         return [ nLeft, nTop ];
                    }
                    else if( boardArray[blockLocationX][boardLocationY + 1] !== 0 ){
                         //console.log(`we seem to have hit a colored piece`);
                         let nLeft = curPiece.xPos;
                         let nTop = boardLocationY - nPieceRow;
                         
                         //break loop and return shadows x and y positions
                         return [ nLeft, nTop ];
                    }                 
               }
          }
     }
     //return this area with impossible values so the array exist === be careful with this
     return[ -1, -1 ]
}


function fnPreSquare( preIndex, nCenterMargin, nCol, nRow, fillColor = 'lightgray', strokeColor = 'grey' ) {
     previewCTX[preIndex].strokeStyle = strokeColor;
     previewCTX[preIndex].fillStyle = fillColor;
     previewCTX[preIndex].fillRect( nCol*PREVSQSIZE+nCenterMargin, nRow*PREVSQSIZE+nCenterMargin, PREVSQSIZE, PREVSQSIZE );
     previewCTX[preIndex].strokeRect( nCol*PREVSQSIZE+nCenterMargin, nRow*PREVSQSIZE+nCenterMargin, PREVSQSIZE, PREVSQSIZE );
}

function fnUpdatePreview( previewArray, preIndex ){
     let nCenterMargin = ( previewCanvas[0].width - PREVSQSIZE * previewArray.length ) / 2;

     previewCTX[preIndex].clearRect(0,0,previewCanvas[0].width,previewCanvas[0].height);

     //console.table(previewArray);

     for( let nCol = 0; nCol < previewArray.length; nCol++ ) {
          for ( let nRow = 0; nRow < previewArray[0].length; nRow++ ) {

               if( previewArray[nCol][nRow] !== 0 ) {
                    blockColor = previewArray[nCol][nRow];
                    blockFill = oColor[blockColor];
                    fnPreSquare( preIndex, nCenterMargin, nCol, nRow, blockFill, 'black')
               } else {
                    fnPreSquare( preIndex, nCenterMargin, nCol, nRow );
               }
          }
     }
}

function fnDrawPreview( preIndex ){
     const PREVIEWCOLS = previewQueue[preIndex].activePiece[0].length;       //number of comlumns - x axis
     const PREVIEWROWS = previewQueue[preIndex].activePiece[0].length;       //number of rows - y axis

     //this is an array the represents the logical PREVIEW AREA
     let previewArray = Array.from({ length:PREVIEWCOLS }, () => 
          Array.from({ length:PREVIEWROWS }, () => 0)
     );

     for( nRow = 0; nRow < previewQueue[preIndex].activePiece[0].length; nRow++ ){
          for( nCol = 0; nCol < previewQueue[preIndex].activePiece[0][0].length; nCol++ ){
                previewArray[nRow][nCol] = previewQueue[preIndex].activePiece[previewQueue[preIndex].pieceOrient][nCol][nRow];
          }
     }

     fnUpdatePreview( previewArray, preIndex );
}

function fnBubbleNextPiece(){
     // make preview at index 0 the current piece
     curPiece = new PieceObject( previewQueue[0].pieceType,
                              previewQueue[0].pieceColor,
                              previewQueue[0].xPos );
     curPiece.UpDatePiece( 'draw' );

     // move up preview at index 1 + 2 to index 0 + 1 respectively = advance to queue
     previewQueue.shift();

     // create a new preview at index 2
     previewQueue.push( CreatPiece() );

     //redraw the preview canvases on the screen
     for( nIndex = 0; nIndex < 3; nIndex++ ){
          fnDrawPreview( nIndex );      //send to fnDrawPreview function the index fo the array of the globale previewQueue
     }
}

function fnDrawHoldingCell( heldPiece ){      
          const HELDCOLS = heldPiece.activePiece[0].length;
          const HELDROWS = heldPiece.activePiece[0][0].length;

          let heldArray = Array.from( {length:HELDCOLS}, () => 
               Array.from( {length: HELDROWS}, () => 0 ));

          for( nRow = 0; nRow < HELDROWS; nRow++ ){
               for( nCol = 0; nCol < HELDCOLS; nCol++ ){
                    heldArray[nRow][nCol] = heldPiece.activePiece[heldPiece.pieceOrient][nCol][nRow];
               }
          } 
          
          fnUpdatePreview( heldArray, 3 );
}

function fnClearHoldingCell(){
     let heldArray = Array.from( {length: 4}, () => 
               Array.from( {length: 4}, () => 0 ));

     fnUpdatePreview( heldArray, 3 );
}

function fnPopulateHold( previewNum ){ 
     if( heldPiece !== null ) return;   //check for piece alread in holding cell

     //get the preview piece that is to be held
     previewNum--;       //the keyboard event will be 1-3 but the array will be 0-2

     let removed = previewQueue.splice(previewNum, 1);
     heldPiece = removed.length > 0 ? removed[0] : null;

     //add a new preview piece to the end of the queue
     previewQueue.push( CreatPiece() );

     //redraw the preview canvases on the screen
     for( nIndex = 0; nIndex < 3; nIndex++ ){
          fnDrawPreview( nIndex );      //send to fnDrawPreview function the index for the array of the globale previewQueue
     }

     //draw the heldPiece in the holding cell on the screen
     fnDrawHoldingCell( heldPiece );
     canUseHoldFlag = true;
}

function fnUseHeldPiece(){
     if( !canUseHoldFlag ) return;      //block using hold if empty or already used

     if( heldPiece !== null ){
          //In here the held piece will be plugged in as the current piece
          curPiece = new PieceObject( heldPiece.pieceType,
                                   heldPiece.pieceColor,
                                   heldPiece.xPos );
          curPiece.UpDatePiece( 'draw' );
     }

     useHeldPieceFlag = false; 
     canUseHoldFlag = false;
     heldPiece = null;

     fnClearHoldingCell();
}

function fnAdjustSpeed( loopDelay ){
     if( nGameScore % 100 === 0 && nGameScore !== 0 && nGameScore !== nLastMilestone ){
          nLastMilestone = nGameScore; 

          //reduce the timer by 50ms each milestone(100pts) but ensure speed never gets faster than 200ms
          loopDelay = Math.max( 200, loopDelay - 50 )
     }
     return loopDelay
}


// Set up KEYBOARRD event listener so user can interact with the piece=tetrimino
document.addEventListener("keydown", (event) => {
     if( event.key === "z" ) {
          //this will cause the piece to rotate 90 degrees counter clockwise (CCW)
          //console.log('rotate CCW');
          curPiece.MovePiece( 'CCW' );
     }
     else if( event.key === "x" || event.key === "ArrowUp" ) {
          //this will cause the piece to rotate 90 degrees clockwise (CW)
          //console.log('rotate CW');
          curPiece.MovePiece( 'CW' );
     }
     else if( event.key === "ArrowLeft" ) {
          //this will cause the piece to move 1 space left
          //console.log('left');
          curPiece.MovePiece( 'left' );
     } 
     else if( event.key === "ArrowRight" ) {
          //this will cause the piece to move 1 space right
          //console.log('right');
          curPiece.MovePiece( 'right' );
     }
     else if( event.key === "ArrowDown") {
          //this will cause the piece to move multiple extra spaces down
          //console.log('down');
          curPiece.MovePiece( 'down' );
     }

     else if( event.key === "Escape" ) {
          gameOverFlag = true;
          console.log(`GAME OVER`);
     }

     else if( event.key === 'p' || event.key === 'P') {
          pausedFlag = !pausedFlag;
          console.log(pausedFlag ? "Game paused" : "Game resumed");

          document.getElementById("pause-overlay").style.visibility = pausedFlag ? "visible" : "hidden";

          if( !pausedFlag ){
               //restart the animation when unpaused
               timeStart = 0;      //reset timing to avaoid jump in pieces
               requestAnimationFrame( fnAnimation );
          }
     }

     else if( event.key === '1' || event.key === '2' || event.key === '3' ){
          fnPopulateHold( event.key );
     }

     else if( event.key === 'h' || event.key === 'H'){
          useHeldPieceFlag = true;
     }
});


//Combined mouse and touch (mobile) listeners and interface
const pointer = {
     active: false,
     id: null,
     source: null,
     startX: 0,
     startY: 0,
     lastX: 0,
     lastY: 0
};

/*
const SQSIZE = 30;          //square size - next version this could vary depending on the window size
const PREVSQSIZE = 20;
*/
let moveAccumulatorX = 0;
let moveAccumulatorY = 0;

const MOVE_THRESHOLD = 20;   // pixels before moving left/right
const DROP_THRESHOLD = 20;   // pixels before soft drop

function handleBoardDrag(dx, dy) {
    moveAccumulatorX += dx;
    moveAccumulatorY += dy;

    // Horizontal movement
    while (moveAccumulatorX > MOVE_THRESHOLD) {
        curPiece.MovePiece( 'right' );
        moveAccumulatorX -= MOVE_THRESHOLD;
    }

    while (moveAccumulatorX < -MOVE_THRESHOLD) {
        curPiece.MovePiece( 'left' );
        moveAccumulatorX += MOVE_THRESHOLD;
    }

    // Vertical movement (soft drop)
    while (moveAccumulatorY > DROP_THRESHOLD) {
        curPiece.MovePiece( 'down' );
        moveAccumulatorY -= DROP_THRESHOLD;
    }
}

function onPointerDown(e, source){
     e.preventDefault();

     pointer.active = true;
     pointer.id = e.pointerId;
     pointer.source = Number( source );

     const rect = e.target.getBoundingClientRect();
     pointer.startX = pointer.lastX = e.clientX - rect.left;
     pointer.startY = pointer.lastY = e.clientY - rect.top;

     e.target.setPointerCapture(e.pointerId);

     //Immediate action to take based on which canvas is selected
     switch( pointer.source ){
          case 0:
               //preview-one selected
               fnPopulateHold( 1 );
               console.log(`Which Canvas: Preview-one`);
               break;
          case 1:
               //preview-two selected
               fnPopulateHold( 2 );
               console.log(`Which Canvas: Preview-two`);
               break;
          case 2:
               //preview-three selected
               fnPopulateHold( 1 );
               console.log(`Which Canvas: Preview-three`);
               break;
          case 3:
               //holding-cell selected
               console.log(`Which Canvas: Holding-Cell`);
               break;
          case 4:
               //board canvas selected
               console.log(`Which Canvas: Board`);
               break;
          default:
               console.log(`Unknown source: ${source}`);
     }
}

function onPointerMove(e){
     if( !pointer.active || e.pointerId !== pointer.id ) return;

     const rect = e.target.getBoundingClientRect();
     const x = e.clientX - rect.left;
     const y = e.clientY - rect.top;

     const dx = x - pointer.lastX;
     const dy = y - pointer.lastY;

     pointer.lastX = x;
     pointer.lastY = y;

     //only react to clicks on the playing board - any other source just return
     if( pointer.source !== 4 ) return; 

     //when the pointer is dragged then move the piece side to side.
     handleBoardDrag( dx, dy );
}

function handleTap( source ){
     switch( source ){
          case 0:
               //preview-one tapped
               fnPopulateHold( 1 );
               break;
          case 1:
               //preview-two tapped
               fnPopulateHold( 2 );
               break;
          case 2:
               //preview-three tapped
               fnPopulateHold( 3 );
               break;
          case 3: 
               //hold-call tapped
               useHeldPieceFlag = true;
               break;
          case 4:
               //board canvas tapped
               curPiece.MovePiece( 'CW' );
               break;
          default:
               console.log(`you tapped somewhere unknown: ${source}`);          
     }
}

function onPointerUp(e){
     if( e.pointerId !== pointer.id ) return;

     e.target.releasePointerCapture(pointer.id);

     //We want to see if the mouse was tapped without a drag movement
     const dx = pointer.lastX - pointer.startX;
     const dy = pointer.lastY - pointer.startY;
     //How many pixels are we going to allow for shaky hands
     const SHAKY_THRESHOLD = 5;

     //Actually check of the click without movement
     if( Math.abs(dx) < SHAKY_THRESHOLD && Math.abs(dy) < SHAKY_THRESHOLD ){
          handleTap( pointer.source );
     }

     //reset the pointer object for the next event
     pointer.active = false;
     pointer.id = null;
}

Object.values( previewCanvas ).forEach(c => {
  c.style.touchAction = "none";
});

Object.entries( previewCanvas ).forEach(([ name, cnv ]) => {
     cnv.addEventListener("pointerdown", e => onPointerDown(e, name));
     cnv.addEventListener("pointermove", onPointerMove);
     cnv.addEventListener("pointerup", onPointerUp);
     cnv.addEventListener("pointercancel", onPointerUp);
});



/* ---------------- Main Game Loop Starts Here --------------- */
// Do any setup that might be necessary before getting the game going
fnIntialize();

// Draw the tetris board to start the game
fnUpdateBoard();

// Creates the first game pice of the game
let curPiece = CreatPiece();
curPiece.UpDatePiece('draw');

//this is for the preview of the next piece but we have only the starting piece to begin with
//let prePiece = CreatPiece();
//fnDrawPreview( prePiece );
let heldPiece = null;
let canUseHoldFlag = false;         //ensures the holding cell has legitimate piece
let useHeldPieceFlag = false;      //used to swap in the held piece instead of preview
fnClearHoldingCell();

let previewQueue = [];
for( nIndex = 0; nIndex < 3; nIndex++ ){
     previewQueue.push( CreatPiece() );
     fnDrawPreview( nIndex );      //send to fnDrawPreview function the index fo the array of the globale previewQueue
}

gameOverFlag = false;
pieceLockedFlag = false;

let timeStart = 0;
let timeDelay = 1000;
let pausedFlag = false;
//let pauseStart = 0;      //time when the game was pause so player has a chance after game resumes

function fnAnimation( timeNow = 0 ){
     if( !timeStart ){
          timeStart = timeNow;
     }

     let timeDelta = timeNow - timeStart;  
         
     if( timeDelta > timeDelay ){        
          pieceLockedFlag = curPiece.CheckLock();

          if( pieceLockedFlag ){
               let nLockLocation = curPiece.LockPiece();
              
               let nNewPoints = fnCheckRow( nLockLocation, timeNow );
               nGameScore += nNewPoints;
               document.querySelectorAll(".score").forEach(el => {
                    el.innerText = nGameScore;
               });

               timeDelay = fnAdjustSpeed( timeDelay );

               // Redraw the board after every piece is locked into place or a row has been removed
               fnUpdateBoard();

               gameOverFlag = fnCheckGameOver( nLockLocation );

               if( !gameOverFlag ){
                    if( useHeldPieceFlag === true ){
                         //move the held piece to the current piece to contine
                         fnUseHeldPiece();
                    }
                    else{ 
                         //Transfer the preview piece to the current piece so we can use it
                         fnBubbleNextPiece();
                    }                    
               }
          } 
          else{
               curPiece.MovePiece('down');

               if( curPiece.yPos === 0 ){
                    //Draw the shadow of the landing position after this move
                    fnLandingShadow();
               }
          }

          timeStart = timeNow;
     }

     fnDrawFlash( timeNow );

     if( !gameOverFlag && !pausedFlag ){
          requestAnimationFrame( fnAnimation );
     }

     if( gameOverFlag === true ) {
          //At the end of the game give the user a message of some kind
          fnProcessResults();
     }
}

fnAnimation(); 



//**************debugging in console to show me the array */
          /*let transposedBoard = transposeArray(boardArray);
          console.table(transposedBoard);  // Transposed view (rows as rows, columns as columns)*/


/* ------------- TO DO LIST ---------------------
1. adjust so that it will work with different screen sizes
2. allow to play on mobile
3. ***** fix this for x=0 and first move draw predicted landing place for the piece
4. add 3 deep preview pience area
5. add holding area for piece
6. animate removing completed rows
7. create a play again button
8. increase the odds of color matching
*/
