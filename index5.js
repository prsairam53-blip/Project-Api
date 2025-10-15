const apiUrl = 'https://mimic-server-api.vercel.app/projects';
  let projects = [];
  let filteredProjects = [];
  let addedProjects = [];
  let currentView = 'list'; // 'list', 'details', 'add-form'

  const projectsGrid = document.getElementById('projects-grid');
  const detailsCard = document.getElementById('details-card');
  const detailsView = document.getElementById('details-view');
  const mainView = document.getElementById('main-view');
  const addFormView = document.getElementById('add-form-view');
  const homeLink = document.getElementById('home-link');
  const searchBar = document.getElementById('search-bar');
  const showAddFormBtn = document.getElementById('show-add-form-btn');
  const projectForm = document.getElementById('project-form');
  const tasksContainer = document.getElementById('tasks-container');
  const addTaskBtn = document.getElementById('add-task-btn');

  async function fetchProjects() {
    const res = await fetch(apiUrl);
    projects = await res.json();
    projects = projects.concat(addedProjects);
    filteredProjects = projects.slice();
  }

  function renderProjectsGrid() {
    currentView = 'list';
    mainView.style.display = 'block';
    detailsView.style.display = 'none';
    addFormView.style.display = 'none';
    homeLink.style.display = 'none';

    projectsGrid.innerHTML = '';
    if (filteredProjects.length === 0) {
      projectsGrid.innerHTML = '<p>No projects found.</p>';
      return;
    }
    filteredProjects.forEach(project => {
      const card = document.createElement('div');
      card.className = 'project-title-card';
      card.textContent = project.name;
      card.onclick = () => showDetails(project);
      projectsGrid.appendChild(card);
    });
  }

  function showDetails(project) {
    currentView = 'details';
    mainView.style.display = 'none';
    detailsView.style.display = 'block';
    addFormView.style.display = 'none';
    homeLink.style.display = 'inline';

    detailsCard.innerHTML = `
        <div >
      <h2>${project.name}</h2>
      <p>${project.description}</p>
      <h3>Tasks</h3>
      <table>
        <thead>
          <tr><th>Task</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${project.tasks.map(task => `<tr><td>${task.task}</td class= text-info><td>${task.status}</td></tr>`).join('')}
        </tbody>
      </table>
      </div>
      `;
  }

  function showAddForm() {
    currentView = 'add-form';
    mainView.style.display = 'none';
    detailsView.style.display = 'none';
    addFormView.style.display = 'block';
    homeLink.style.display = 'inline';
    clearAddForm();
  }

  function clearAddForm() {
    document.getElementById('project-name').value = '';
    document.getElementById('project-desc').value = '';
    tasksContainer.innerHTML = '';
  }

  function addTaskInput(task = '', status = '') {
    const div = document.createElement('div');
    div.innerHTML = `
      <input type="text" placeholder="Task description""  value="${task}" required />
      <select required>
        <option value="">Select status</option>
        <option value="Not Started" ${status === 'Not Started' ? 'selected' : ''}>Not Started</option>
        <option value="In Progress" ${status === 'In Progress' ? 'selected' : ''}>In Progress</option>
        <option value="Completed" ${status === 'Completed' ? 'selected' : ''}>Completed</option>
      </select>
      <button type="button">Remove</button>
    `;
    const removeBtn = div.querySelector('button');
    removeBtn.onclick = () => div.remove();
    tasksContainer.appendChild(div);
  }

  homeLink.onclick = () => {
    if (currentView === 'details' || currentView === 'add-form') {
      renderProjectsGrid();
      searchBar.value = '';
    }
  };

  searchBar.oninput = () => {
    const query = searchBar.value.toLowerCase();
    filteredProjects = projects.filter(p => p.name.toLowerCase().includes(query));
    renderProjectsGrid();
  };

  showAddFormBtn.onclick = showAddForm;

  addTaskBtn.onclick = () => addTaskInput();

  projectForm.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('project-name').value.trim();
    const desc = document.getElementById('project-desc').value.trim();

    if (!name || !desc) {
      alert('Please fill all required fields.');
      return;
    }

    const taskDivs = tasksContainer.querySelectorAll('div');
    if (taskDivs.length === 0) {
      alert('Add at least one task.');
      return;
    }

    const newTasks = [];
    for(const div of taskDivs) {
      const inputs = div.querySelectorAll('input, select');
      const taskDesc = inputs[0].value.trim();
      const taskStatus = inputs[1].value;
      if (!taskDesc || !taskStatus) {
        alert('Please fill all task details.');
        return;
      }
      newTasks.push({
        id: Date.now() + Math.random(),
        projectId: null,
        task: taskDesc,
        status: taskStatus
      });
    }

    const newProject = {
      id: Date.now(),
      name,
      userId: null,
      description: desc,
      tasks: newTasks
    };

    projects.push(newProject);
    filteredProjects = projects.slice();
    alert('Project added locally (not saved on server).');
    renderProjectsGrid();
    searchBar.value = '';
  };

  (async function init() {
    await fetchProjects();
    renderProjectsGrid();
  })();