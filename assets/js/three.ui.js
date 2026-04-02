(function () {
    const root = (window.ThreePortfolio = window.ThreePortfolio || {});

    function showSidePanels(container, project) {
        const state = root.state || (root.state = {});
        state.currentProject = project;

        if (!state.leftPanel) {
            state.leftPanel = document.createElement('div');
            state.rightPanel = document.createElement('div');
            state.leftPanel.className = 'project-panel panel-left';
            state.rightPanel.className = 'project-panel panel-right';
            state.leftPanel.style.left = '0';
            state.rightPanel.style.right = '0';
            state.leftPanel.style.width = '0px';
            state.rightPanel.style.width = '0px';

            container.append(state.leftPanel, state.rightPanel);
        }

        const technologies = project.technologies.map(tech =>
            `<span class="tech-badge">${tech.name}</span>`
        ).join('');

        state.leftPanel.innerHTML = `
            <div class="panel-content">
                <h2 class="project-title">${project.title}</h2>
                <p class="project-subtitle">${project.subtitle}</p>
                ${project.links.live ? `<a href="${project.links.live}" target="_blank" class="project-link">Voir le projet â†’</a>` : ''}
            </div>
        `;

        state.rightPanel.innerHTML = `
            <div class="panel-content-wide">
                <h3 class="panel-heading">Description</h3>
                <p class="project-description">${project.longDescription || project.description}</p>

                <h3 class="panel-heading">Technologies</h3>
                <div class="tech-tags">
                    ${technologies}
                </div>
            </div>
        `;

        setTimeout(() => {
            state.leftPanel.style.width = '466px';
            state.rightPanel.style.width = 'calc((100vw - 100vh) / 2)';
        }, 50);
    }

    root.ui = {
        showSidePanels
    };
})();
