"""
Selenium test for FoodHub (Home, Menu, Cart & Orders) - VISIBLE browser version.

Usage (PowerShell, inside the selenium folder, venv active):
    python test_app.py http://your-ALB-DNS-name            -> visible Chrome window
    python test_app.py http://your-ALB-DNS-name --headless -> no window

A screenshot is saved after every test case into the 'screenshots' folder.
"""
import os
import sys
import time

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

args = [a for a in sys.argv[1:] if not a.startswith("--")]
HEADLESS = "--headless" in sys.argv
BASE_URL = (args[0] if args else "http://localhost").rstrip("/")
SHOT_DIR = "screenshots"
PAUSE = 0 if HEADLESS else 2  # seconds to pause so you can watch the browser

os.makedirs(SHOT_DIR, exist_ok=True)


def make_driver():
    opts = Options()
    if HEADLESS:
        opts.add_argument("--headless=new")
        opts.add_argument("--window-size=1400,1000")
    else:
        opts.add_argument("--start-maximized")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    return webdriver.Chrome(options=opts)  # Selenium Manager fetches the driver


def main():
    driver = make_driver()
    wait = WebDriverWait(driver, 20)
    passed = 0
    total = 8
    results = []

    def click(element):
        # Scroll to the middle of the screen first: the cart summary panel is sticky,
        # so Selenium's default scroll can leave the button hidden behind other elements.
        driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", element)
        time.sleep(0.3)
        element.click()

    def shot(name):
        path = os.path.join(SHOT_DIR, name)
        driver.save_screenshot(path)
        return path

    def ok(message, shot_name):
        nonlocal passed
        passed += 1
        time.sleep(PAUSE)
        shot(shot_name)
        line = f"PASS {passed}: {message}  [screenshot: {SHOT_DIR}/{shot_name}]"
        results.append(line)
        print(line)

    try:
        print(f"Opening {BASE_URL}")

        # ---- Test 1: home page title
        driver.get(BASE_URL + "/index.html")
        assert "FoodHub" in driver.title, f"Bad title: {driver.title}"
        ok("home page title contains FoodHub", "01_home_title.png")

        # ---- Test 2: heading element
        heading = wait.until(EC.visibility_of_element_located((By.ID, "app-title")))
        assert "Delicious food" in heading.text, f"Bad heading: {heading.text}"
        ok(f"heading element verified -> {heading.text}", "02_home_heading.png")

        # ---- Test 3: menu loads from the database
        click(driver.find_element(By.LINK_TEXT, "Menu"))
        wait.until(lambda d: len(d.find_elements(By.CSS_SELECTOR, "#menu-list .menu-item")) >= 1)
        count = len(driver.find_elements(By.CSS_SELECTOR, "#menu-list .menu-item"))
        assert count >= 8, f"Expected 8 dishes from the database, found {count}"
        ok(f"menu page loaded {count} dishes from the database", "03_menu_loaded.png")

        # ---- Test 4: search filter
        search = driver.find_element(By.ID, "search")
        search.send_keys("biryani")
        wait.until(lambda d: len(d.find_elements(By.CSS_SELECTOR, "#menu-list .menu-item")) == 1)
        item_name = driver.find_element(By.CSS_SELECTOR, "#menu-list .item-name").text
        assert "Biryani" in item_name
        ok(f"search filter works -> {item_name}", "04_menu_search.png")

        # ---- Test 5: add to cart
        click(driver.find_element(By.CSS_SELECTOR, "#menu-list .add-btn"))
        wait.until(EC.text_to_be_present_in_element((By.ID, "cart-count"), "1"))
        ok("item added to cart, cart badge shows 1", "05_added_to_cart.png")

        # ---- Test 6: checkout
        click(driver.find_element(By.ID, "nav-cart"))
        wait.until(EC.text_to_be_present_in_element((By.ID, "cart-list"), item_name))
        customer = f"Selenium {int(time.time())}"
        driver.find_element(By.ID, "customer-name").send_keys(customer)
        driver.find_element(By.ID, "customer-phone").send_keys("03001234567")
        driver.find_element(By.ID, "customer-address").send_keys("12 Garden Town, Lahore")
        shot("06a_checkout_form_filled.png")
        time.sleep(PAUSE)
        click(driver.find_element(By.ID, "place-order-btn"))
        wait.until(EC.text_to_be_present_in_element((By.ID, "message"), "placed successfully"))
        ok("order placed -> " + driver.find_element(By.ID, "message").text, "06_order_placed.png")

        # ---- Test 7: order listed in Recent orders
        found = False
        for attempt in range(1, 9):
            try:
                WebDriverWait(driver, 4).until(
                    EC.text_to_be_present_in_element((By.ID, "orders-list"), customer)
                )
                found = True
                break
            except Exception:
                driver.refresh()
        assert found, "Order not found in Recent orders on any instance"
        ok(f"order saved in the database and listed in Recent orders ({customer})", "07_recent_orders.png")

        # ---- Test 8: database page shows the tables (frontend -> backend -> database)
        driver.get(BASE_URL + "/database.html")
        wait.until(lambda d: len(d.find_elements(By.CSS_SELECTOR, ".db-table table")) >= 5)
        names = [h.text for h in driver.find_elements(By.CSS_SELECTOR, ".db-table h2")]
        assert any("menu_items" in n for n in names) and any("orders" in n for n in names), names
        ok(f"database page shows {len(names)} tables", "08_database_tables.png")

        host = driver.find_element(By.ID, "server-host").text
        print("Request served by:", host)
        assert passed == total
        print(f"\nALL TESTS PASSED ({passed}/{total}). Screenshots are in the '{SHOT_DIR}' folder.")
        time.sleep(PAUSE)
    except Exception as exc:
        shot("FAILED.png")
        print("TEST FAILED:", exc)
        print(f"Failure screenshot: {SHOT_DIR}/FAILED.png")
        sys.exit(1)
    finally:
        driver.quit()


if __name__ == "__main__":
    main()
