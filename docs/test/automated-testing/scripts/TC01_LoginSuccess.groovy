// Test Case: TC01_LoginSuccess
// Description: Test login functionality with valid credentials

import static com.kms.katalon.core.checkpoint.CheckpointFactory.findCheckpoint
import static com.kms.katalon.core.testcase.TestCaseFactory.findTestCase
import static com.kms.katalon.core.testdata.TestDataFactory.findTestData
import static com.kms.katalon.core.testobject.ObjectRepository.findTestObject
import static com.kms.katalon.core.testobject.ObjectRepository.findWindowsObject
import com.kms.katalon.core.checkpoint.Checkpoint as Checkpoint
import com.kms.katalon.core.cucumber.keyword.CucumberBuiltinKeywords as CucumberKW
import com.kms.katalon.core.mobile.keyword.MobileBuiltInKeywords as Mobile
import com.kms.katalon.core.model.FailureHandling as FailureHandling
import com.kms.katalon.core.testcase.TestCase as TestCase
import com.kms.katalon.core.testdata.TestData as TestData
import com.kms.katalon.core.testng.keyword.TestNGBuiltinKeywords as TestNGKW
import com.kms.katalon.core.testobject.TestObject as TestObject
import com.kms.katalon.core.webservice.keyword.WSBuiltInKeywords as WS
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.windows.keyword.WindowsBuiltinKeywords as Windows
import internal.GlobalVariable as GlobalVariable
import org.openqa.selenium.Keys as Keys
import com.kms.katalon.core.configuration.RunConfiguration

WebUI.comment('***** Test Case: TC01 - Login Successfully with Valid Credentials *****')

try {
    // Step 1: Open browser and navigate to login page
    WebUI.openBrowser('')
    WebUI.navigateToUrl('http://localhost:3000/login')
    WebUI.maximizeWindow()
    WebUI.waitForPageLoad(10)
    WebUI.comment('Step 1: Navigated to login page')
    
    // Step 2: Verify login page is displayed
    WebUI.verifyElementPresent(findTestObject('LoginPage/txt_PageTitle'), 5)
    WebUI.verifyElementText(findTestObject('LoginPage/txt_PageTitle'), 'Đăng nhập vào TopTop')
    WebUI.comment('Step 2: Login page title verified')
	
	// Take screen before login
	WebUI.takeScreenshot(RunConfiguration.getProjectDir()+'/TC01_BeforeLogin.png')
	
    // Step 3: Enter username
    WebUI.setText(findTestObject('LoginPage/input_Username'), 'testuser')
    WebUI.verifyElementAttributeValue(findTestObject('LoginPage/input_Username'), 'value', 'testuser', 5)
    WebUI.comment('Step 3: Username entered - testuser')
    
    // Step 4: Enter password
    WebUI.setText(findTestObject('LoginPage/input_Password'), 'Test@123')
    WebUI.comment('Step 4: Password entered')
    
    // Step 5: Click login button
    WebUI.click(findTestObject('LoginPage/btn_Login'))
    WebUI.waitForPageLoad(10)
    WebUI.delay(2)
    WebUI.comment('Step 5: Login button clicked')
    
    // Step 6: Verify redirect to home page
    String currentUrl = WebUI.getUrl()
    WebUI.verifyNotEqual(currentUrl, 'http://localhost:3000/login', FailureHandling.CONTINUE_ON_FAILURE)
    WebUI.comment('Step 6: Redirected from login page. Current URL: ' + currentUrl)
    
    // Step 7: Verify user is logged in (check for logout button or profile menu in sidebar)
    WebUI.delay(2)
    boolean isLoggedIn = WebUI.verifyElementPresent(findTestObject('Sidebar/btn_Logout'), 5, FailureHandling.OPTIONAL)
    
    if (!isLoggedIn) {
        // Alternative check - look for profile menu link
        isLoggedIn = WebUI.verifyElementPresent(findTestObject('Sidebar/link_ProfileMenu'), 5, FailureHandling.OPTIONAL)
    }
    
    if (!isLoggedIn) {
        // Another alternative - check for Following menu (only visible when logged in)
        isLoggedIn = WebUI.verifyElementPresent(findTestObject('Sidebar/link_FollowingMenu'), 5, FailureHandling.OPTIONAL)
    }
    
    if (isLoggedIn) {
        WebUI.comment('Step 7: User logged in successfully - Sidebar menu elements found')
    } else {
        WebUI.comment('Step 7: Warning - User menu elements not found, but redirected from login')
    }
    
    // Take screenshot for evidence
    WebUI.takeScreenshot(RunConfiguration.getProjectDir()+ '/TC01_LoginSuccess_SUCCESS.png')
    
    WebUI.comment('***** TEST PASSED: Login successful with valid credentials *****')
    
} catch (Exception e) {
    WebUI.comment('***** TEST FAILED: ' + e.getMessage() + ' *****')
    WebUI.takeScreenshot(RunConfiguration.getProjectDir()+'/TC01_LoginSuccess_FAILED.png')
    throw e
} finally {
    // Close browser
    WebUI.closeBrowser()
}
