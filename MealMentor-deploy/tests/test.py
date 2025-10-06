import unittest
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time


class MealMentorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        options = Options()
        cls.driver_path = "D:\\Applications\\environments\\yandexdriver.exe"
        cls.service = Service(cls.driver_path)
        cls.driver = webdriver.Chrome(service=cls.service, options=options)
        cls.driver.maximize_window()
        cls.base_url = "https://localhost:5000"
        cls.wait = WebDriverWait(cls.driver, 10)

    @classmethod
    def tearDownClass(cls):
        cls.driver.quit()

    def setUp(self):
        self.driver.get(self.base_url)

    def test_register(self):
        self.driver.get(f"{self.base_url}/register")
        self.driver.find_element(By.ID, "details-button").click()
        self.driver.find_element(By.ID, "proceed-link").click()
        self.driver.find_element(By.ID, "email").send_keys("usr@example.com")
        self.driver.find_element(By.ID, "login").send_keys("usr")
        self.driver.find_element(By.ID, "password").send_keys("usrusr")
        self.driver.find_element(By.XPATH, "//a[contains(text(), 'Зарегистрироваться')]").click()
        self.wait.until(EC.url_contains("login"))

    def test_login(self):
        self.searchInput = (By.CSS_SELECTOR, "[class='search-input']")
        self.driver.get(f"{self.base_url}/login")
        self.driver.find_element(By.ID, "details-button").click()
        self.driver.find_element(By.ID, "proceed-link").click()
        self.driver.find_element(By.ID, "email").send_keys("jokeiminny@gmail.com")
        self.driver.find_element(By.ID, "password").send_keys("jokimi")
        self.driver.find_element(By.XPATH, "//a[contains(text(), 'Войти')]").click()
        self.wait.until(EC.presence_of_element_located(self.searchInput))

    def test_logout(self):
        self.test_login()
        self.driver.get(f"{self.base_url}/login?logout=success")
        self.wait.until(EC.url_contains("login"))
        self.assertIn("login", self.driver.current_url)

    def test_password_change(self):
        self.searchInput = (By.CSS_SELECTOR, "[class='search-input']")
        self.test_login()
        self.driver.get(f"{self.base_url}/account")
        self.wait.until(EC.presence_of_element_located((By.ID, "password"))).send_keys("111111")
        self.driver.find_element(By.ID, "confirm_password").send_keys("111111")
        self.driver.find_element(By.XPATH, "//a[contains(text(), 'Сменить пароль')]").click()
        alert = self.wait.until(EC.alert_is_present())
        alert_text = alert.text
        expected_text = "Пароль был изменён."
        self.assertEqual(alert_text, expected_text,
            f"Текст алерта не совпадает. Ожидалось: '{expected_text}', получено: '{alert_text}'")
        alert.accept()
        self.wait.until(EC.presence_of_element_located(self.searchInput))

    def test_user_recipe_list_loading(self):
        self.test_login()
        self.driver.get(f"{self.base_url}/userRecipes")
        recipes = self.wait.until(
            EC.presence_of_all_elements_located((By.CSS_SELECTOR, ".recipe-item"))
        )
        time.sleep(5);
        self.assertGreater(len(recipes), 0, "Список рецептов не загрузился")

    def test_category_list_loading(self):
        self.test_login()
        btn = self.driver.find_element(
            By.XPATH, f".//a[contains(@href, 'javascript:getAdminContent()')]"
        )
        btn.click()
        meal_t = self.wait.until(
            EC.presence_of_all_elements_located((By.ID, "categories-table"))
        )
        self.assertGreater(len(meal_t), 0, "Список пуст")

    def test_add_recipe_category(self):
        self.test_login()
        btn = self.driver.find_element(
            By.XPATH, f".//a[contains(@href, 'javascript:getAdminContent()')]"
        )
        btn.click()
        self.driver.find_element(By.ID, "category-name-input").send_keys("test")
        self.driver.find_element(
            By.XPATH, f".//a[contains(@href, 'javascript:addCategory()')]").click()

    def test_update_recipe_category(self):
        self.test_login()
        btn = self.driver.find_element(
            By.XPATH, f".//a[contains(@href, 'javascript:getAdminContent()')]"
        )
        btn.click()
        category_row = self.wait.until(
            EC.presence_of_element_located((By.XPATH, "//tr[td[contains(text(), 'test')]]"))
        )
        category_id = category_row.find_element(By.XPATH, "./td[1]").text
        print(category_id)
        fill_btn = category_row.find_element(
            By.XPATH, f".//a[contains(@href, 'javascript:fillCategory({category_id})')]"
        )
        fill_btn.click()
        self.driver.find_element(By.ID, "category-name-input").send_keys("ed")
        update_btn = self.driver.find_element(
            By.XPATH, f".//a[contains(@href, 'javascript:updateCategory()')]"
        )
        update_btn.click()

    def test_delete_recipe_category(self):
        self.test_login()
        btn = self.driver.find_element(
            By.XPATH, f".//a[contains(@href, 'javascript:getAdminContent()')]"
        )
        btn.click()
        category_row = self.wait.until(
            EC.presence_of_element_located((By.XPATH, "//tr[td[contains(text(), 'tested')]]"))
        )
        category_id = category_row.find_element(By.XPATH, "./td[1]").text
        delete_btn = category_row.find_element(
            By.XPATH, f".//a[contains(@href, 'javascript:deleteCategory({category_id})')]"
        )
        delete_btn.click()

    def test_recipe_search(self):
        self.driver.find_element(By.ID, "details-button").click()
        self.driver.find_element(By.ID, "proceed-link").click()
        search_input = self.wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, ".search-input"))
        )
        search_input.send_keys("паста")

        results = self.wait.until(
            EC.presence_of_all_elements_located((By.CSS_SELECTOR, ".recipe-item"))
        )
        self.assertGreater(len(results), 0, "Список пуст")

if __name__ == "__main__":
    unittest.main()