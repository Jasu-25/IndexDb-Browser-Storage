
import './App.css'
import { useEffect, useState } from 'react'

function App() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    internCompany: '',
    companyLoc: ''
  });

  let [Studentsdata, setStudentsdata] = useState([]);
  let [Editid, setEditid] = useState(null);

  const [errors, setErrors] = useState({})

  const validators = {
    firstName: (v) => v.trim() ? '' : 'First name is required',
    lastName: (v) => v.trim() ? '' : 'Last name is required',
    email: (v) => {
      if (!v.trim()) return 'Email is required'
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return re.test(v) ? '' : 'Enter a valid email address'
    },
    phone: (v) => {
      if (!v.trim()) return 'Phone is required'
      const re = /^\+?\d{10,15}$/
      return re.test(v) ? '' : 'Enter a valid phone (10-15 digits, optional +)'
    },
    internCompany: (v) => v.trim() ? '' : 'Company is required',
    companyLoc: (v) => v.trim() ? '' : 'Location is required'
  }

  function handleChange(e) {
    const { id, value } = e.target
    setForm(prev => ({ ...prev, [id]: value }))
    setErrors(prev => ({ ...prev, [id]: '' }))
  }

  function validateAll() {
    const next = {}
    Object.keys(form).forEach((key) => {
      const err = validators[key] ? validators[key](form[key]) : ''
      if (err) next[key] = err
    })
    setErrors(next)
    return Object.keys(next).length === 0
  }




  function handleSubmit(e) {
    e.preventDefault()
    if (!validateAll()) return

    let db = indexedDB.open("StudentsDB", 1);
    db.onsuccess = () => {
      let id = db.result;
      let tnx = id.transaction("students", "readwrite");
      let store = tnx.objectStore("students");
      if (Editid === null) {
        store.add(form);
      }
      else {
        store.put(form, Editid);
      }
      tnx.oncomplete = () => {
        loadData();
        setForm({ firstName: '', lastName: '', email: '', phone: '', internCompany: '', companyLoc: '' })
        setErrors({})
        setEditid(null);
      }
    }


  }


  function loadData() {
    let Tablerow = [];
    let db = indexedDB.open("StudentsDB", 1);
    db.onupgradeneeded = () => {
      let id = db.result;
      id.createObjectStore("students", { autoIncrement: true });
    }
    db.onsuccess = () => {
      let id = db.result;
      let txs = id.transaction("students", "readonly");
      let st = txs.objectStore("students");
      let cursor = st.openCursor();
      cursor.onsuccess = () => {
        let data = cursor.result;
        if (data) {
          Tablerow.push({
            key:data.key , firstName: data.value.firstName, lastName: data.value.lastName, email: data.value.email, phone: data.value.phone, internCompany: data.value.internCompany, companyLoc: data.value.companyLoc
          });
          data.continue();
        }
      }
      txs.oncomplete = () => {
        setStudentsdata(Tablerow);
      }
    }
  }

  function Editdata(studentid) {
    let db = indexedDB.open("StudentsDB", 1);
    setEditid(studentid);
    db.onsuccess = () => {
      let id = db.result;
      let tnx = id.transaction("students", "readwrite");
      let store = tnx.objectStore("students");
      let cursor = store.get(studentid);
      cursor.onsuccess = () => {
        let data = cursor.result;
        setForm(
          {
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            email: data.email || '',
            phone: data.phone || '',
            internCompany: data.internCompany || '',
            companyLoc: data.companyLoc || ''
          }
        )
      }


    }

    db.onerror = () => {
      setEditid(null);
    }
  }

  function DeleteEntry(studentid) {
    let db = indexedDB.open("StudentsDB", 1);
    db.onsuccess = () => {
      let id = db.result;
      let tnx = id.transaction("students", "readwrite");
      let store = tnx.objectStore("students");
      store.delete(studentid);
      tnx.oncomplete = () => {
        loadData();
      }

    }
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <main className="container">
      <header className="page-header">
        <h1>Person Details</h1>
        <p className="subtitle">Enter internship candidate information below.</p>
      </header>

      <div className="layout-grid">
        <section className="card form-section">
          <form id="detailsForm" onSubmit={handleSubmit} noValidate>

            <div className="input-row">
              <div className="input-group">
                <label htmlFor="firstName">First Name</label>
                <input type="text" id="firstName" value={form.firstName} onChange={handleChange} placeholder="e.g. stev" aria-invalid={!!errors.firstName} />
                <span className="error-msg" id="error-firstName">{errors.firstName}</span>
              </div>
              <div className="input-group">
                <label htmlFor="lastName">Last Name</label>
                <input type="text" id="lastName" value={form.lastName} onChange={handleChange} placeholder="e.g. jobs" aria-invalid={!!errors.lastName} />
                <span className="error-msg" id="error-lastName">{errors.lastName}</span>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input type="email" id="email" value={form.email} onChange={handleChange} placeholder="intern@example.com" aria-invalid={!!errors.email} />
              <span className="error-msg" id="error-email">{errors.email}</span>
            </div>

            <div className="input-group">
              <label htmlFor="phone">Phone Number</label>
              <input type="tel" id="phone" value={form.phone} onChange={handleChange} placeholder="+910000000000" aria-invalid={!!errors.phone} />
              <span className="error-msg" id="error-phone">{errors.phone}</span>
            </div>

            <div className="input-row">
              <div className="input-group">
                <label htmlFor="internCompany">Internship Company</label>
                <input type="text" id="internCompany" value={form.internCompany} onChange={handleChange} placeholder="e.g. Microsoft" aria-invalid={!!errors.internCompany} />
                <span className="error-msg" id="error-internCompany">{errors.internCompany}</span>
              </div>
              <div className="input-group">
                <label htmlFor="companyLoc">Company Location</label>
                <input type="text" id="companyLoc" value={form.companyLoc} onChange={handleChange} placeholder="e.g. Hyderabad" aria-invalid={!!errors.companyLoc} />
                <span className="error-msg" id="error-companyLoc">{errors.companyLoc}</span>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary submit-btn" data-type="insert">Submit Details</button>
            </div>
          </form>
        </section>

        <section className="card table-section">
          <div className="table-container">
            <table id="dataTable">
              <thead>
                <tr>
                  <th>First Name</th>
                  <th>Last Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Update</th>
                  <th>Delete</th>
                </tr>
              </thead>
              <tbody id="tableBody">
                {Studentsdata.length === 0 ?
                  (<tr className="empty-state">
                    <td colSpan="8">No data available. Please add details.</td>
                  </tr>) : (
                    <>
                      {Studentsdata.map((student) => {
                        return (
                          <tr>
                            <td>{student.firstName}</td>
                            <td>{student.lastName}</td>
                            <td>{student.email}</td>
                            <td>{student.phone}</td>
                            <td>{student.internCompany}</td>
                            <td>{student.companyLoc}</td>
                            <td>
                              <button className="btn-action btn-update" onClick={()=>(Editdata(student.key))}>Update</button>
                            </td>
                            <td>
                              <button className="btn-action btn-delete" onClick={()=>(DeleteEntry(student.key))}>Delete</button>
                            </td>
                          </tr>
                        )
                      })}
                    </>
                  )}

              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}

export default App
