let requestHeaders = { 
    'Authorization': `${localStorage.getItem('accessToken')}`,
    'Content-Type': 'application/json', 
    'Accept': 'application/json'
}

//saved

async function postAddSavedRecord(savedid) {
    return await fetch(`/saved/add/${savedid}`, {
        method: 'POST',
        headers: requestHeaders
    });
}

async function deleteDeleteSavedRecord(savedid) {
    return await fetch(`/saved/delete/${savedid}`, {
        method: 'DELETE',
        headers: requestHeaders
    });
}

async function postGetSaved() {
    return await fetch("/saved", {
        method: 'POST',
        headers: requestHeaders
    });
}

//admin
async function getGetAdminModerate() {
    return await fetch("/admin/adminmoderate", {
        method: 'GET',
        headers: requestHeaders
    });
}

async function getGetAdminContent() {
    return await fetch("/admin/admincontent", {
        method: 'GET',
        headers: requestHeaders
    });
}

async function postGetModerateDataAdmin() {
    return await fetch("/admin/adminmoderate", {
        method: 'POST',
        headers: requestHeaders,
        credentials: 'include'
    });
}

async function putApproveRecipeAdmin(recipeid) {
    return await fetch(`/admin/approve/${recipeid}`, {
        method: 'PUT',
        headers: requestHeaders
    });
}

async function putDisapproveRecipeAdmin(recipeid) {
    return await fetch(`/admin/disapprove/${recipeid}`, {
        method: 'PUT',
        headers: requestHeaders
    });
}

async function postGetRecipesDataAdmin() {
    return await fetch("/admin/adminrecipes", {
        method: 'POST',
        headers: requestHeaders
    });
}

async function postGetUserRecipes() {
    return await fetch("/userRecipes", { method: 'POST', headers: requestHeaders, });
}

async function deleteDeleteUserRecipe({ recipeid, authorid }) {
    return await fetch(`/userRecipes/delete/${recipeid}`, {
        method: 'DELETE',
        headers: requestHeaders,
        body: JSON.stringify({ authorid })
    });
}

//auth
async function getGetUserName() {
    return await fetch("/username", {
        method: 'GET',
        headers: requestHeaders
    });
}

async function getGetUser() {
    return await fetch("/user", {
        method: 'GET',
        headers: requestHeaders
    });
}

async function postRegister({ login, email, password }) {
    return await fetch("/register", {
        method: 'POST',
        headers: requestHeaders,
        body: JSON.stringify({ login, email, password })
    });
}

async function postChangePassword(newPassword) {
    return await fetch("/change-password", {
        method: 'POST',
        headers: requestHeaders,
        body: JSON.stringify({ newPassword })
    });
}

async function postRequestPasswordReset(email) {
    return await fetch("/reset-password", {
        method: 'POST',
        headers: requestHeaders,
        body: JSON.stringify({ email })
    });
}

//recipes
async function getRecipesFilterSearch(qs) {
    return await fetch("/recipes?" + qs, {
        method: 'GET',
        headers: requestHeaders
    });
}

async function getRecipesJSON(id) {
    return await fetch(`/recipes/getJSON/${id}`, {
        method: 'GET',
        headers: requestHeaders
    });
}

//meals
async function getGetMeal(mealid) {
    return await fetch(`/meals/${mealid}`, {
        method: 'GET',
        headers: requestHeaders
    });
}

async function getGetMeals() {
    return await fetch("/meals", {
        method: 'GET',
        headers: requestHeaders
    });
}

async function postAddMeal({ mealname }) {
    return await fetch("/meals", {
        method: 'POST',
        headers: requestHeaders,
        body: JSON.stringify({ mealname })
    });
}

async function putUpdateMeal({ mealid, mealname }) {
    return await fetch("/meals", {
        method: 'PUT',
        headers: requestHeaders,
        body: JSON.stringify({ mealid, mealname })
    });
}

async function deleteDeleteMeal(mealid) {
    return await fetch(`/meals/${mealid}`, {
        method: 'DELETE',
        headers: requestHeaders
    });
}

async function getGetCategory(categoryid) {
    return await fetch(`/categories/${categoryid}`, {
        method: 'GET',
        headers: requestHeaders
    });
}

async function getGetCategories() {
    return await fetch("/categories", {
        method: 'GET',
        headers: requestHeaders
    });
}

async function postAddCategory({ categoryname }) {
    return await fetch("/categories", {
        method: 'POST',
        headers: requestHeaders,
        body: JSON.stringify({ categoryname })
    });
}

async function putUpdateCategory({ categoryid, categoryname }) {
    return await fetch("/categories", {
        method: 'PUT',
        headers: requestHeaders,
        body: JSON.stringify({ categoryid, categoryname })
    });
}

async function deleteDeleteCategory(categoryid) {
    return await fetch(`/categories/${categoryid}`, {
        method: 'DELETE',
        headers: requestHeaders
    });
}

async function getGetIngredient(id) {
    return await fetch(`/ingredients/${id}`, {
        method: 'GET',
        headers: requestHeaders
    });
}

async function getGetIngredients() {
    return await fetch("/ingredients", {
        method: 'GET',
        headers: requestHeaders
    });
}

async function postAddIngredient({ ingredientname, measurement, density, pieceweight, ingredienttype }) {
    return await fetch("/ingredients", {
        method: 'POST',
        headers: requestHeaders,
        body: JSON.stringify({ ingredientname, measurement, density, pieceweight, ingredienttype }),
        credentials: 'include'
    });
}

async function putUpdateIngredient({ ingredientid, ingredientname, measurement, density, pieceweight, ingredienttype }) {
    return await fetch("/ingredients", {
        method: 'PUT',
        headers: requestHeaders,
        body: JSON.stringify({ ingredientid, ingredientname, measurement, density, pieceweight, ingredienttype })
    });
}

async function deleteDeleteIngredient(ingredientid) {
    return await fetch(`/ingredients/${ingredientid}`, {
        method: 'DELETE',
        headers: requestHeaders
    });
}

async function handleResponseErrors(response) {
    if (response.status === 401) {  
        alert('Вы не вошли в аккаунт!');
        document.location.assign('/login');
    }
    else if (response.status === 403) {
        alert('У Вас нет доступа к этому функционалу!');
    }
    else {
        alert(`Что-то пошло не так (${response.status}): ${await response.json()}`);
    }
}