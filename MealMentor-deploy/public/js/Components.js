function recipe(value) {
    return (
        `
            <div class="recipe-item-wrapper recipe-item-wrapper-row">
                <div class="recipe-item">
                    <a id="recipe-id" href="/recipes/get/${value.recipeid}">
                        <div class="recipe-item-body">
                            <img src="/images/${value.images[0]?.uri}" alt="${value.images[0]?.description}">
                            <div class="recipe-item-header">
                                <div class="recipe-item-title">
                                    <h2 class="h2-recipe-title">${value.title}</h2>
                                    <div class="account-dropdown-partial">
                                        <button class="recipe-more-button account-dropdown-button" type="button" style="width: 20px;"></button>
                                        <div class="account-dropdown-content">
                                            <a class="drop-top" href="javascript:addSavedRecord(${value.recipeid});">Сохранить</a>
                                            <a class="drop-bottom" href="javascript:deleteSavedRecord(${value.recipeid});">Удалить</a>
                                        </div>
                                    </div>
                                </div>
                                <div class="recipe-item-short-details">
                                    <p style="">👤&nbsp;&nbsp;${value.author.login}</p>
                                    <div class="recipe-item-footer">
                                        <div class="rounded-sign">${value.category.categoryname}</div>
                                        <div class="rounded-sign">${value.meal.mealname}</div>
                                        <div class="rounded-sign">Готовка: ${value.timetocook} минут</div>
                                    </div>
                                    <div class="recipe-ingredients">${ recipe_ingredients(value.recipe_ingredients) }</div>
                                </div>
                            </div>
                        </div>
                    </a>
                </div>    
            </div>
        `
    )
}

function recipe_ingredients(recipe_ingredients) {
    let t = '<span style="font-size: 15px; margin-bottom: 10px;">Ингредиенты:</span>\n';
    recipe_ingredients.forEach((ingredient, index) => {
        t += `<p style="font-size: 14px;">${index + 1}. ${ingredient.ingredient.ingredientname} - ${ingredient.quantity} ${ingredient.ingredient.measurement}</p>`;
    });
    return t;
}

const commonButton = function(href, content = '⮾', message = 'Вы уверены, что хотите удалить этот рецепт?') {
    return (
        `
        <div class='delete-button-wrapper' style="width: 50px;
                height: 50px;
                padding: 5px;
                border-radius: 25px;
                display: flex;
                justify-content: center;
                align-items: center;">
            <a href='javascript:${href}' onclick="return confirm('${message}');" style="text-decoration: none; color: inherit; font-weight: bold; font-size: 1.2em;">${content}</a>
        </div>
        `
    )
}

const deleteButton = function(recipeid, authorid) {
    return commonButton(`DeleteUserRecipe(${recipeid}, ${authorid})`);
}

const deleteButtonAdmin = function(recipeid, authorid) {
    return commonButton(`DeleteRecipeAdmin(${recipeid}, ${authorid})`);
}

const deleteButtonSaved = function(recipeid) {
    return commonButton(`deleteAndUpdateSaved(${recipeid})`);
}

const approveButton = function(recipeid) {
    return commonButton(`approveRecipe(${recipeid})`, '✔', 'Одобрить рецепт?');
}

const disapproveButton = function(recipeid) {
    return commonButton(`disapproveRecipe(${recipeid})`, '✖', 'Отклонить рецепт?');
}

const updateButton = function(recipeid) {
    return commonButton(`editAndUpdate(${recipeid})`, '✏', 'Редактировать рецепт?');
}