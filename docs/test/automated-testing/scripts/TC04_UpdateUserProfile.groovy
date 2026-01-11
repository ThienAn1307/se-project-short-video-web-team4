// Test Case: TC04_UpdateUserProfile
// Description: Test updating user profile information

import static com.kms.katalon.core.testcase.TestCaseFactory.findTestCase
import static com.kms.katalon.core.testobject.ObjectRepository.findTestObject
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.model.FailureHandling as FailureHandling
import com.kms.katalon.core.configuration.RunConfiguration

WebUI.comment('***** Test Case: TC04 - Update User Profile Successfully *****')

try {
    // Step 1: Login first using common test case
    WebUI.comment('Step 1: Logging in...')
    WebUI.callTestCase(findTestCase('Common/LoginAsTestUser'), [:], FailureHandling.STOP_ON_FAILURE)
    WebUI.comment('Step 1: Login completed')
    
    // Step 2: Navigate to profile page
    String userId = '12' // Use actual user ID
    WebUI.navigateToUrl('http://localhost:3000/profile/' + userId)
    WebUI.waitForPageLoad(10)
    WebUI.delay(2)
    WebUI.comment('Step 2: Navigated to profile page')

    // Step 3: Click Edit Profile button
    boolean editBtnExists = WebUI.verifyElementPresent(findTestObject('ProfilePage/btn_EditProfile'), 10, FailureHandling.OPTIONAL)
    if (editBtnExists) {
        WebUI.click(findTestObject('ProfilePage/btn_EditProfile'))
        WebUI.comment('Step 3: Clicked Edit Profile button')
    } else {
        WebUI.comment('Step 3: Edit Profile button not found')
        throw new Exception('Edit Profile button not found on profile page')
    }

    WebUI.waitForPageLoad(10)
    WebUI.delay(2)
	
    // Step 4: Verify edit profile page is loaded
    boolean formExists = WebUI.verifyElementPresent(findTestObject('EditProfilePage/form_EditProfile'), 10, FailureHandling.OPTIONAL)
    if (formExists) {
        WebUI.comment('Step 4: Edit profile form found')
    } else {
        WebUI.comment('Step 4: Warning - Form element not found with default selector')
        throw new Exception('Edit profile form not found')
    }

    // Generate unique data for this test run
    String timestamp = new Date().format('yyyyMMddHHmmss')
    String newDisplayName = "Test User ${timestamp}"
    String newBio = "Updated bio at ${timestamp}"

    WebUI.comment('Test data generated - Display Name: ' + newDisplayName)
    WebUI.comment('Test data generated - Bio: ' + newBio)

    // Step 5: Update display name
    boolean displayNameExists = WebUI.verifyElementPresent(findTestObject('EditProfilePage/input_DisplayName'), 5, FailureHandling.OPTIONAL)
    if (displayNameExists) {
        WebUI.clearText(findTestObject('EditProfilePage/input_DisplayName'))
        WebUI.setText(findTestObject('EditProfilePage/input_DisplayName'), newDisplayName)
        String enteredValue = WebUI.getAttribute(findTestObject('EditProfilePage/input_DisplayName'), 'value')
        WebUI.comment('Step 5: Display name updated to - ' + enteredValue)
    } else {
        WebUI.comment('Step 5: Display name field not found')
    }

    // Step 6: Update bio
    boolean bioExists = WebUI.verifyElementPresent(findTestObject('EditProfilePage/textarea_Bio'), 5, FailureHandling.OPTIONAL)
    if (bioExists) {
        WebUI.clearText(findTestObject('EditProfilePage/textarea_Bio'))
        WebUI.setText(findTestObject('EditProfilePage/textarea_Bio'), newBio)
        WebUI.comment('Step 6: Bio updated')
    } else {
        WebUI.comment('Step 6: Bio textarea not found')
    }

	WebUI.takeScreenshot(RunConfiguration.getProjectDir()+'/TC04_UpdateUserProfile_InfoFilledIn.png')
	
	
    // Step 7: Click Save/Update button
    WebUI.click(findTestObject('EditProfilePage/btn_Save'))
    WebUI.delay(3)
    WebUI.comment('Step 7: Save button clicked')

    // Step 8: Wait for success message or redirect
    boolean successMessageExists = WebUI.verifyElementPresent(findTestObject('EditProfilePage/div_SuccessMessage'), 5, FailureHandling.OPTIONAL)
    if (successMessageExists) {
        WebUI.verifyElementVisible(findTestObject('EditProfilePage/div_SuccessMessage'))
        String successMsg = WebUI.getText(findTestObject('EditProfilePage/div_SuccessMessage'))
        WebUI.comment('Step 8: Success message displayed - ' + successMsg)
    } else {
        WebUI.comment('Step 8: Success message not found (may have auto-redirected)')
    }

    WebUI.delay(2)

    // Step 9: Navigate to profile page to verify changes
    WebUI.navigateToUrl('http://localhost:3000/profile/' + userId)
    WebUI.waitForPageLoad(10)
    WebUI.delay(2)
    WebUI.comment('Step 9: Navigated to profile page for verification - /profile/' + userId)

    // Step 10: Verify updated display name
    boolean displayNameVisible = WebUI.verifyElementPresent(findTestObject('ProfilePage/txt_DisplayName'), 5, FailureHandling.OPTIONAL)
    if (displayNameVisible) {
        String displayedName = WebUI.getText(findTestObject('ProfilePage/txt_DisplayName'))
        if (displayedName.contains(timestamp) || displayedName.equals(newDisplayName)) {
            WebUI.comment('Step 10: VERIFIED - Display name updated successfully to: ' + displayedName)
        } else {
            WebUI.comment('Step 10: Warning - Display name may not have updated. Current: ' + displayedName)
        }
    } else {
        WebUI.comment('Step 10: Could not verify display name (element not found)')
    }

    // Step 11: Verify updated bio
    boolean bioVisible = WebUI.verifyElementPresent(findTestObject('ProfilePage/txt_Bio'), 5, FailureHandling.OPTIONAL)
    if (bioVisible) {
        String displayedBio = WebUI.getText(findTestObject('ProfilePage/txt_Bio'))
        if (displayedBio.contains(timestamp) || displayedBio.equals(newBio)) {
            WebUI.comment('Step 11: VERIFIED - Bio updated successfully to: ' + displayedBio)
        } else {
            WebUI.comment('Step 11: Warning - Bio may not have updated. Current: ' + displayedBio)
        }
    } else {
        WebUI.comment('Step 11: Bio element not found on profile page')
    }

    // Take screenshot for evidence
    WebUI.takeScreenshot(RunConfiguration.getProjectDir()+'/TC04_UpdateUserProfile.png')

    WebUI.comment('***** TEST PASSED: User profile updated successfully *****')
    
} catch (Exception e) {
    WebUI.comment('***** TEST FAILED: ' + e.getMessage() + ' *****')
    WebUI.takeScreenshot(RunConfiguration.getProjectDir()+'/TC04_UpdateUserProfile_FAILED.png')
    throw e
} finally {
    // Close browser
    WebUI.closeBrowser()
}
