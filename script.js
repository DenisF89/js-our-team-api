
//recupero gli elementi del DOM
    const cardContainer = document.getElementById("cardcontainer");
    const nameInput = document.getElementById("input-name");
    const roleInput = document.getElementById("input-role");
    const mailInput = document.getElementById("input-email");
    const fileInput = document.getElementById("input-file");
    const btnSend   = document.getElementById("send");
    const btnCancel = document.getElementById("cancel");
    const btnFiltra = document.getElementById("filtra");
    const filterInput = document.getElementById("input-filter");
    const btnUndo = document.getElementById("undo");
    const checkedInput = document.getElementById("check");
    const btnDelete = document.getElementById("delete");
    const btnSelect = document.getElementById("select");

    let teamMembers = []; // dichiaro un array vuoto che verrà caricato dal server

//FUNZIONI

//funzione crea stringa con lista membri del team
function createCardList (team){
  let cardlist = `<div class="row row-cols-md-2 row-cols-lg-3 g-4">`;                     // creo una stringa di HTML per creare la lista di cards
  for(let member of team){                                                                //Ciclo FOR (element OF Array)
    cardlist += `<div class="col">
                    <div class="card">
                        <img src="${member.img}" class="card-img-top" 
                        onerror="this.onerror=null; this.src='./img/user.png';" alt="Immagine non disponibile"> 
                        <div class="card-body">
                            <h3 class="card-title">${member.name}</h3>
                            <p class="card-text">${member.role}</p>
                            <a href="mailto:${member.email}" class="card-text">${member.email}</a>
                        </div>
            
                        <div class="form-check pointer">
                          <input class="form-check-input check" type="checkbox" value="${member.name}">
                          </div>
                    </div>
                </div>`
  }
  cardlist += `</div>`;
  return cardlist;                              //attenzione: se carico un file immagine che non esiste dentro la cartella immagini
                                                //si attiva l'attributo img onerror che carica l'immagine user.png presente nella cartella
}

//Funzione per svuotare il form
    function emptytable(){
        nameInput.value="";
        roleInput.value="";
        mailInput.value="";
        fileInput.value="";
    }


//Funzioni di controllo

  //Funzione Check Name
    function checkName(name){ 
      let result="";
      if(!name){result = "Username"}
      else{result = name.trim()}
      return result;
    }

  //Funzione Check Image
      function checkImage(image){
        let result ="";
          if (!image || image.files.length == 0){    //se non ho caricato nessuna immagine
            result="img/user.png";                    //carico una immagine di utente default
          }
          else{
            const imgName = image.files[0].name;    //files è un array di oggetti file caricati con l'input. files[0] prende il primo (e unico caricato)
            result = "img/" + imgName;              //ogni file ha proprietà nome(img.jpg), size(byte), type(jpeg)
          }
          return result;
      }
      
  //Funzione Check Ruolo
      function checkRole(role){ 
          let result="";
          if(!role){result = "Membro del Team"}
          else{result = role}
          return result;
        }

  //Funzione Check Email
  function checkMail(mail){ 
          let result="";
          if(!mail){result = "team@mail.it"}
          else{result = mail}
          return result;
        }

//EVENTI

    //CARICAMENTO PAGINA CON RICHIESTA AJAX (AXIOS)
    document.addEventListener('DOMContentLoaded', function () {           //quando si è caricata la pagina
      const url="https://boolean-teachers.github.io/mock/api/members/";   //url dalla quale viene caricato il codice JSON
      axios.get(url).then(response => {                                   //metodo get + then (se riceve risposta positiva esegui la funzione)
        teamMembers = response.data;                                      //data restituisce i contenuti della risposta del server
        console.log(teamMembers);
        cardContainer.innerHTML = createCardList(teamMembers);            //invoco la funzione e passo l'array di oggetti ricevuto dal server
      })
      .catch(error => {                                                   //se la comunicazione tra client e server restituisce un errore
        console.error("Errore:", error);                                  //stampo l'errore in console
      })
      .finally(()=>{                                                      //il codice viene eseguito in  entrambi i casi (risposta o errore)
        console.log("Fine richiesta ajax");
      });                   
    });

    //CLICK ANNULLA
    btnCancel.addEventListener("click", function(event) {
        event.preventDefault();
        emptytable();
    });

    //CLICK INSERISCI (SEND FORM)
    btnSend.addEventListener("click", function(event) {

        event.preventDefault();
        //Carico i dati inseriti nel form
        const name = checkName(nameInput.value);
        const role = checkRole(roleInput.value);                                                
        const email = checkMail(mailInput.value);
        const img = checkImage(fileInput);   

        //creo nuovo membro
        let newMember = {name,role,email,img};                                            //Sintassi corta {name:name,role:role, ecc..}
        const str = Object.values(newMember).join(", ");                                  //Stringa con tutti i valori del nuovo oggetto
        teamMembers.push(newMember);                                                      //Aggiungo il nuovo record all'array di oggetti
        console.log("Inserito nuovo membro: "+str);
        emptytable();
        cardContainer.innerHTML = createCardList(teamMembers); //Ricarico e stampo la lista di cards
    });

    //CLICK FILTRA
    btnFiltra.addEventListener("click", function(event) {
        event.preventDefault();
        let filter = filterInput.value;                                                       //Recupero valore del filtro selezionato
        if(!filter){return;}                                                                  //Se non è stato scelto il filtro esci dall'evento
        const filteredTeam = teamMembers.filter(function(member) {                            //Creo un nuovo array filtrando il team con la seguente funzione:
        return member.role == filter;});                                                      //ritorno solo gli oggetti che hanno chiave role uguale al valore filtrato
        cardContainer.innerHTML = createCardList(filteredTeam);    //Stampo il nuovo Array di oggetti filtrato
    });

    //CLICK ELIMINA FILTRO
    btnUndo.addEventListener("click", function(event) {
        event.preventDefault();
        cardContainer.innerHTML = createCardList(teamMembers);
        filterInput.value="";
    });

    //CLICK SELEZIONA RECORD

    btnSelect.addEventListener("click", function(event) {             //Toggle Event attiva/disattiva selezione per eliminare card
      event.preventDefault();

      const checks = document.querySelectorAll(".check");             //Seleziono tutti chechbox con classe check 
      const currentDisplay = getComputedStyle(checks[0]).display;     //Recupero attributo display del primo elemento
      
        if (currentDisplay == "none") {       
          checks.forEach(function(check) {                            //Ciclo ForEach: per ogni elemento eseguo funzione
            check.style.display = "block";                            //rendo visibili i checkbox
          });
          btnSelect.innerHTML= "Deseleziona";                         //Cambio etichetta al bottone
        } else {
          checks.forEach(function(check) {
            check.checked = false;                                    //deseleziono le card
            check.style.display = "none";                             //nascondo gli input 
          });
          btnSelect.innerHTML= "Seleziona";                           //Cambio etichetta al bottone
        }
    });

    //ABILITO IL BOTTONE ELIMINA QUANDO C'E' ALMENO UN CHECHBOX SELEZIONATO

    document.addEventListener("change", function(e) {                             //al cambio dell'elemento selezionato
      if (e.target.classList.contains("check")) {                                 //se l'elemento ha classe check (è un checkbox)
        const checkedElements = document.querySelectorAll(".check:checked");      //lista degli elementi checkati
        const checked = checkedElements.length > 0;                               //se ce n'è almeno 1, checked è true (booleano)
        btnDelete.disabled = !checked;                                            //se checked è true, disabled è false e viceversa
      }
    });

    //CLICK ELIMINA RECORD                                                                                                                                                                                                                      

    btnDelete.addEventListener("click", function(event) {
      event.preventDefault();

      const selected = [];                                                    //Creo array dei valori(nomi) degli elementi checkati
      const checkedMembers = document.querySelectorAll('.check:checked');     //Seleziono tutti chechbox checkati

      for (let i = 0; i < checkedMembers.length; i++) {                       
          selected.push(checkedMembers[i].value);                             //inserisco i valori da eliminare nell'array
      }

      if (confirm("Sei sicuro di voler eliminare "+selected+"?")) {           //Alert di conferma per procedere
        
        for (let i = teamMembers.length - 1; i >= 0; i--) {                   //Ciclo per ogni oggetto del team al contrario*
          if (selected.includes(teamMembers[i].name)) {                       //se nell'array eliminati c'è il nome del membro del team
              teamMembers.splice(i, 1);                                       //elimino l'oggetto dall'array (1 oggetto) alla posizione (indice del membro)
          }                                                                   //*splice toglie l'indice indicato e scala quello dei successivi
        }                                                                       //quindi per ciclare tutti i membri parto dall'indice piu alto.
        btnSelect.innerHTML= "Seleziona";                                     //toggle Selezione
        btnDelete.disabled = true;                                            //toggle Disabilito Elimina
        filterInput.value="";                                                 //Elimina selezione filtro
        cardContainer.innerHTML = createCardList(teamMembers);  //ristampo la lista di card (quindi anche i check tornano display:none come da css)                                                       
      }
    });


