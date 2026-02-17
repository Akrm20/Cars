async function loadTree() {
    const container = document.getElementById('tree-container');
    const accounts = await getAllAccounts();
    container.innerHTML = ""; // مسح المحتوى الحالي

    const tree = buildHierarchy(accounts, null);
    container.appendChild(renderTree(tree));
}

function buildHierarchy(accounts, parentId) {
    return accounts
        .filter(acc => acc.parentId === parentId)
        .map(acc => ({ ...acc, children: buildHierarchy(accounts, acc.id) }));
}

function renderTree(nodes) {
    const ul = document.createElement('ul');
    ul.style.listStyle = "none";
    ul.style.paddingRight = "15px";
    
    nodes.forEach(node => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div style="border-bottom:1px solid #eee; padding:5px; display:flex; justify-content:space-between;">
                <span>${node.id} - ${node.name}</span>
                ${node.level < 6 ? `<button onclick="promptAdd('${node.id}', ${node.level + 1})" style="font-size:9px;">+</button>` : ''}
            </div>
        `;
        if (node.children.length > 0) {
            li.appendChild(renderTree(node.children));
        }
        ul.appendChild(li);
    });
    return ul;
}

function promptAdd(parentId, level) {
    const name = prompt("اسم الحساب الجديد:");
    const id = prompt("رقم الحساب (مثلاً 1101):");
    if (name && id) {
        addAccount(id, name, parentId, level);
        loadTree();
    }
}