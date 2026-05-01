let subjects = JSON.parse(localStorage.getItem("subjects")) || [];
let weekClasses = JSON.parse(localStorage.getItem("weekClasses")) || [];
let chartInstance = null;

// ===== SAVE =====
function saveData(){
  let user = auth.currentUser;

  if(!user){
    console.log("User not logged in");
    return;
  }

  db.collection("attendance")
    .doc(user.uid)
    .set({
      subjects: subjects
    })
    .then(()=>{
      console.log("✅ Data saved to Firebase");
    })
    .catch(err=>{
      console.log(err);
    });
}

// ===== CALCULATE =====
function calculate(){
  let total = Number(document.getElementById("total").value);
  let present = Number(document.getElementById("present").value);

  if(total<=0) return;

  let percent = (present/total*100).toFixed(2);

  document.getElementById("percentText").innerText = percent+"%";
  document.getElementById("summary").innerText = present+"/"+total;
}

// ===== SUBJECTS =====
function addSubject(){
  let name = document.getElementById("subName").value;
  let total = Number(document.getElementById("subTotal").value);
  let present = Number(document.getElementById("subPresent").value);

  if(!name || total<=0) return;

  subjects.push({name,total,present});
  saveData();
  renderSubjects();
}

function renderSubjects(){
  let container = document.getElementById("subjectsList");
  container.innerHTML="";

  subjects.forEach((s,i)=>{
    let percent = ((s.present/s.total)*100).toFixed(2);

    container.innerHTML += `
      <div>
        ${s.name} - ${percent}%
        <span>
          <button onclick="editSubject(${i})">✏️</button>
          <button onclick="deleteSubject(${i})">🗑️</button>
        </span>
      </div>
    `;
  });

  calculateAverage();
  drawChart();
}

function editSubject(i){
  let p = prompt("Present:", subjects[i].present);
  let t = prompt("Total:", subjects[i].total);

  if(p && t){
    subjects[i].present = Number(p);
    subjects[i].total = Number(t);
    saveData();
    renderSubjects();
  }
}

function deleteSubject(i){
  subjects.splice(i,1);
  saveData();
  renderSubjects();
}

function clearAllSubjects(){
  subjects=[];
  saveData();
  renderSubjects();
}

// ===== AVG =====
function calculateAverage(){
  if(subjects.length===0) return;

  let sum=0;
  subjects.forEach(s=> sum += (s.present/s.total)*100);

  let avg = (sum/subjects.length).toFixed(2);

  document.getElementById("avg").innerText = avg+"%";

  document.getElementById("statusText").innerText =
    avg<60 ? "🔴 Danger" :
    avg<75 ? "🟠 Risk" : "🟢 Safe";
}

// ===== AI =====
function runAI(){
  let total = Number(document.getElementById("total").value);
  let present = Number(document.getElementById("present").value);
  let target = Number(document.getElementById("target").value);

  let current = (present/total*100);

  let result = `Current: ${current.toFixed(2)}%<br>`;

  if(current>=target){
    let bunk = Math.floor((present*100/target)-total);
    result += `😎 Safe, bunk ${bunk}`;
  } else {
    let need = Math.ceil(((target*total)-(present*100))/(100-target));
    result += `📚 Attend ${need}`;
  }

  document.getElementById("aiResult").innerHTML = result;
}

// ===== FUTURE =====
function simplePredict(){
  let t = Number(document.getElementById("total").value);
  let p = Number(document.getElementById("present").value);
  let a = Number(document.getElementById("futureAttend").value);
  let b = Number(document.getElementById("futureBunk").value);

  let percent = ((p+a)/(t+a+b)*100).toFixed(2);
  document.getElementById("predictionResult").innerText = percent+"%";
}

// ===== AUTO ADD =====
function autoInput(){
  let day = prompt("Day (Mon)");
  let count = Number(prompt("Classes"));

  for(let i=0;i<count;i++){
    let subject = prompt("Subject:");
    let time = prompt("Time HH:MM");

    weekClasses.push({day,subject,time});
  }

  function saveWeek(){
  localStorage.setItem("weekClasses", JSON.stringify(weekClasses));
}


  alert("Added!");
}

// ===== TODAY =====
function showToday(){
  let days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  let today = days[new Date().getDay()];

  let list = weekClasses.filter(c=>c.day===today);

  let result="";
  list.forEach(c=>{
    result += c.time+" - "+c.subject+"<br>";
  });

  document.getElementById("outputBox").innerHTML = result || "No class";
}

// ===== CURRENT =====
function currentClass(){
  let now = new Date().toTimeString().slice(0,5);

  let current = weekClasses.find(c=>c.time<=now);

  document.getElementById("outputBox").innerHTML =
    current ? current.subject : "No class";
}

// ===== NEXT =====
function nextClass(){
  let now = new Date().toTimeString().slice(0,5);

  let next = weekClasses.find(c=>c.time>now);

  document.getElementById("outputBox").innerHTML =
    next ? next.subject : "No next class";
}

// ===== CHART =====
function drawChart(){
  const ctx = document.getElementById("subjectChart");

  const labels = subjects.map(s => s.name);
  const data = subjects.map(s => ((s.present/s.total)*100).toFixed(2));

  if(chartInstance){
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: "Attendance %",
        data: data,
        backgroundColor: data.map(v =>
          v<60 ? "#ef4444" :
          v<75 ? "#f59e0b" : "#22c55e"
        )
      }]
    }
  });
}

// ===== INIT =====
renderSubjects();

// ===== SIGNUP =====
function signup(){
  let email = document.getElementById("email").value;
  let pass = document.getElementById("password").value;

  auth.createUserWithEmailAndPassword(email, pass)
    .then(()=>{
      alert("✅ Account Created");
    })
    .catch(err=>{
      alert(err.message);
    });
}

// ===== LOGIN =====
function login(){
  let email = document.getElementById("email").value;
  let pass = document.getElementById("password").value;

  auth.signInWithEmailAndPassword(email, pass)
    .then(()=>{
      alert("✅ Login Success");
    })
    .catch(err=>{
      alert(err.message);
    });
}

// ===== LOGOUT =====
function logout(){
  auth.signOut();
  alert("Logged out");
}

// ===== USER STATUS =====
auth.onAuthStateChanged(user=>{
  if(user){
    document.getElementById("userStatus").innerText =
      "👤 Logged in: " + user.email;
  } else {
    document.getElementById("userStatus").innerText =
      "❌ Not Logged In";
  }
});


function loadData(){
  let user = auth.currentUser;

  if(!user) return;

  db.collection("attendance")
    .doc(user.uid)
    .get()
    .then(doc=>{
      if(doc.exists){
        subjects = doc.data().subjects || [];
        renderSubjects();
      }
    });
}

auth.onAuthStateChanged(user=>{
  if(user){
    document.getElementById("userStatus").innerText =
      "👤 " + user.email;

    loadData(); // 🔥 auto load
  } else {
    document.getElementById("userStatus").innerText =
      "Not Logged In";
  }
});