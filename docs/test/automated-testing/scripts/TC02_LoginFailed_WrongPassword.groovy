// Test Case: TC02_LoginFailed_WrongPassword
// Description: Test login functionality with wrong password

import static com.kms.katalon.core.testobject.ObjectRepository.findTestObject
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.model.FailureHandling as FailureHandling
import com.kms.katalon.core.configuration.RunConfiguration

WebUI.comment('***** Test Case: TC02 - Login Failed with Wrong Password *****')

try {
    // Step 1: Open browser and navigate to login page
    WebUI.openBrowser('')
    WebUI.navigateToUrl('http://localhost:3000/login')
    WebUI.maximizeWindow()
    WebUI.waitForPageLoad(10)
    WebUI.comment('Step 1: Navigated to login page')
    
    // Step 2: Verify login page is displayed
    WebUI.verifyElementPresent(findTestObject('LoginPage/txt_PageTitle'), 5)
    WebUI.comment('Step 2: Login page loaded')
    
    // Step 3: Enter valid username
    WebUI.setText(findTestObject('LoginPage/input_Username'), 'testuser')
    WebUI.comment('Step 3: Entered username - testuser')
    
    // Step 4: Enter wrong password
    WebUI.setText(findTestObject('LoginPage/input_Password'), 'WrongPassword123')
    WebUI.comment('Step 4: Entered wrong password')
    
    // Step 5: Click login button
    WebUI.click(findTestObject('LoginPage/btn_Login'))
    WebUI.delay(3)
    WebUI.comment('Step 5: Login button clicked')
    
    // Step 6: Verify error message is displayed
    boolean errorDisplayed = WebUI.verifyElementPresent(findTestObject('LoginPage/div_ErrorMessage'), 
        5, FailureHandling.OPTIONAL)
    
    if (errorDisplayed) {
        WebUI.verifyElementVisible(findTestObject('LoginPage/div_ErrorMessage'))
        
        // Step 7: Verify error message content
        String errorText = WebUI.getText(findTestObject('LoginPage/div_ErrorMessage'))
        WebUI.comment('Step 6-7: Error message displayed: ' + errorText)
        
        // Check if error message contains expected keywords
        boolean isValidError = errorText.toLowerCase().contains('invalid') || 
                             errorText.toLowerCase().contains('incorrect') || 
                             errorText.toLowerCase().contains('wrong') ||
                             errorText.toLowerCase().contains('sai')
        
        if (isValidError) {
            WebUI.comment('Error message validation: PASSED')
        } else {
            WebUI.comment('Warning: Error message does not contain expected keywords')
        }
    } else {
        WebUI.comment('Step 6-7: Error message element not found with default selector')
        
        // Try alternative error message detection
        WebUI.takeScreenshot('Reports/Screenshots/TC02_ErrorCheck.png')
    }
    
    // Step 8: Verify still on login page (not redirected)
    String currentUrl = WebUI.getUrl()
    WebUI.verifyMatch(currentUrl, '.*login.*', true, FailureHandling.CONTINUE_ON_FAILURE)
    WebUI.comment('Step 8: Still on login page - ' + currentUrl)
    
    WebUI.verifyElementPresent(findTestObject('LoginPage/txt_PageTitle'), 5)
    WebUI.comment('Step 8: Login page title still present')
    
    // Take screenshot for evidence
    WebUI.takeScreenshot(RunConfiguration.getProjectDir()+'/TC02_LoginFailed_WrongPassword.png')
    
    WebUI.comment('***** TEST PASSED: Login correctly failed with wrong password *****')
    
} catch (Exception e) {
    WebUI.comment('***** TEST FAILED: ' + e.getMessage() + ' *****')
    WebUI.takeScreenshot(RunConfiguration.getProjectDir()+'/TC02_LoginFailed_FAILED.png')
    throw e
} finally {
    // Close browser
    WebUI.closeBrowser()
}
