// Common Test Case: LoginAsTestUser
// Description: Reusable test case for logging in as test user
// This can be called from other test cases

import static com.kms.katalon.core.testobject.ObjectRepository.findTestObject
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.model.FailureHandling as FailureHandling

WebUI.comment('***** Common Test Case: Login As Test User *****')

try {
    // Step 1: Open browser
    WebUI.openBrowser('')
    WebUI.navigateToUrl('http://localhost:3000/login')
    WebUI.maximizeWindow()
    WebUI.waitForPageLoad(10)
    WebUI.comment('Navigated to login page')
    
    // Step 2: Enter credentials
    WebUI.setText(findTestObject('LoginPage/input_Username'), 'testuser')
    WebUI.setText(findTestObject('LoginPage/input_Password'), 'Test@123')
    WebUI.comment('Credentials entered')
    
    // Step 3: Click login
    WebUI.click(findTestObject('LoginPage/btn_Login'))
    WebUI.waitForPageLoad(10)
    WebUI.delay(3)
    WebUI.comment('Login completed')
    
    // Verify login success
    String currentUrl = WebUI.getUrl()
    if (!currentUrl.contains('login')) {
        WebUI.comment('Login successful - redirected to: ' + currentUrl)
    } else {
        WebUI.comment('Warning: Still on login page')
    }
    
} catch (Exception e) {
    WebUI.comment('Login failed: ' + e.getMessage())
    WebUI.takeScreenshot('Reports/Screenshots/Common_Login_FAILED.png')
    throw e
}
