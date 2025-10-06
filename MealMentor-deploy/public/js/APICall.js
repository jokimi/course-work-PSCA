    async function addSavedRecord(id) {
        let response = await postAddSavedRecord(id);
        if (response.status === 200) {
            alert('Рецепт добавлен в Сохранённое');
        }
        else
            await handleResponseErrors(response);
    }

    async function deleteSavedRecord(id) {
        let response = await deleteDeleteSavedRecord(id);
        if (response.status === 200) {
            alert('Рецепт удалён из Сохранённого');
            await getSaved();
        }
        else
            await handleResponseErrors(response);
    }

    async function getUsername() {
        let username;
        let response = await getGetUserName();
        if (response.status === 200) {
            username = (await response.json()).username;
        }
        else
            username = 'guest';
        return username;
    }