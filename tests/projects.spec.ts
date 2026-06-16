import { test, expect } from '@playwright/test';
import { ProjectPageObjects } from '../resources/pageObjects';
import { CommonFunctions } from '../resources/commonFunctions';
import { Page } from '@playwright/test';

// Test data
const HOST = 'https://rd-stage.web.app/';
const USER_NAME = 'thao.lai@ogilvy.com';
const PASSSWORD = 'PassW0rd2024#';
const MEMBER = 'quanghien.nguyen@verticurl.com';
const MEMBER_NAME = 'Hien Quang';
const MANAGER = 'minhkhoa.nguyen@ogilvy.com';
const MANAGER_NAME = 'Khoa Nguyen';

const PROMPT_SAMSUNG = 'Create a project for Samsung to marketing new phone line called Samsung Galaxy S25 in South Korea market, target is to increase sale revenue. Do not ask me anymore question';
const PROMPT_UNILEVER  = 'Create a project for Unilever to marketing new cosmetics line in US market, target is to increase sale revenue. Do not ask me anymore question';
const PROMPT_TOYOTA  = 'Create a project for Toyota to marketing new automotive car in Japan market, target is to increase sale revenue. Do not ask me anymore question';
const PROMPT_PEPSI  = 'Create a project for Pepsi to marketing new drink line in the US, target is to increase sale revenue. Do not ask me anymore question';
const PROMPT_CREATE_MINDSET = 'Create a new unique mindset, that is of a young working professional who values their appearance, watches influencer content, spends considerable time on social media and is open about experimenting with their looks.';


async function setup(page: Page) {
  const objects = new ProjectPageObjects(page);
  const common = new CommonFunctions(page);
  return { objects, common };
}

async function openManageTeamMembers(page: Page, objects: ProjectPageObjects) {
  const common = new CommonFunctions(page);
  await common.openProjectActions();
  await objects.btnManageTeamMember.waitFor({ state: 'visible', timeout: 10000 });
  await objects.btnManageTeamMember.click();
}

// Navigate back to dashboard, then edit the first project to append a unique ISO timestamp suffix.
// Returns the updated project name. Delegates the edit/save/verify steps to CommonFunctions.
async function updateProjectNameWithTimestamp(
  page: Page,
  objects: ProjectPageObjects,
  common: CommonFunctions
): Promise<string> {
  await objects.btnHome.click();
  await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
  return common.editFirstProjectNameWithTimestamp();
}

// Send the "revise Key talking points" prompt followed by "ok" in the Briefing chat,
// waiting for the AI loading skeleton to appear then disappear after each send.
async function chatBriefingReviseKeyTalkingPoints(memberPage: Page, memberObjects: ProjectPageObjects) {
  const aiLoadingSkeleton = memberPage.locator('.skeleton').first();
  // Wait for the initial Briefing summary to finish loading before sending chat
  await memberObjects.chatBriefing.waitFor({ state: 'visible', timeout: 60000 });
  await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 120000 });
  await memberObjects.chatBriefing.click();
  await memberObjects.chatBriefing.fill('Can you revise the Key talking points to be 20 words max each point?');
  await memberPage.waitForTimeout(500);
  await memberObjects.btnChatBriefingSend.click();
  await aiLoadingSkeleton.waitFor({ state: 'visible', timeout: 30000 });
  await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 60000 });
  await memberObjects.chatBriefing.click();
  await memberObjects.chatBriefing.fill('ok');
  await memberPage.waitForTimeout(500);
  await memberObjects.btnChatBriefingSend.click();
  await aiLoadingSkeleton.waitFor({ state: 'visible', timeout: 30000 });
  await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 60000 });
}

test.describe('Project Suite', () => {
  test.setTimeout(360000); // 6 minutes for project creation tests

  test('Project_1: Ask Agent to create a new project with Mindset module', async ({ page }) => {
    const { objects, common } = await setup(page);

    // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project
    await common.createProjectViaAgent(PROMPT_UNILEVER);

    // Check if Mindsets are created along with the project
    await objects.leftMenu.hover();
    await page.waitForTimeout(1000);
    await expect(objects.menuMindsets).toBeVisible({ timeout: 3000 });

    // Delete project after test
    await objects.btnHome.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    await common.deleteFirstProject();
  });


  test('Project_2 + Mindset_3: Ask Agent to create a new project WITHOUT Mindset module', async ({ page }) => {
    const { objects, common } = await setup(page);

    // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project
    await objects.btnCreateNewWorkspace.click();
    await objects.btnProposalResponse.waitFor({ state: 'visible' });
    await objects.txtAgent.fill(PROMPT_TOYOTA);
    await objects.txtAgent.press('Enter');
    await page.waitForTimeout(3000);

    await objects.btnBringMeToProject.waitFor({ state: 'visible' });
    await objects.checkboxMindset.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    await objects.checkboxMindset.click();
    await page.waitForTimeout(2000);
    await objects.btnBringMeToProject.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    await objects.btnBringMeToProject.click();
    await page.waitForTimeout(3000);
    await objects.btnLetRoll.waitFor({ state: 'visible' });
    await objects.btnLetRoll.click();
    await objects.chatbotDataGenerated.waitFor({ state: 'visible', timeout: 240000 });

    // Check if Mindsets are NOT created along with the project
    await objects.leftMenu.hover();
    await page.waitForTimeout(1000);
    await expect(objects.menuMindsets).not.toBeVisible({ timeout: 3000 });

    // Turn on Mindsets
    await objects.btnSeeAllMeodules.click();
    await page.waitForTimeout(3000); // Wait for toolbox to appear
    await objects.btnMindsetOff.scrollIntoViewIfNeeded();
    await objects.btnMindsetOff.click();
    await objects.btnSet.click();
    await expect(objects.rdToolboxPopup).not.toBeVisible();

    // Count if 3 mindsets are created
    await objects.leftMenu.hover();
    await page.waitForTimeout(1000);
    await expect(objects.menuMindsets).toBeVisible();
    await objects.menuMindsets.click();
    await objects.mindsetItem.first().waitFor({ state: 'visible', timeout: 180000 });
    // Wait until all "Building Mindset..." loaders are gone before counting
    await expect(page.locator("//div[contains(text(),'Building Mindset')]").first()).toBeHidden({ timeout: 180000 });
    const numberOfMindsets = await objects.mindsetItem.count();
    expect(numberOfMindsets).toBe(3);

    // Count if 3 influencers are created
    await objects.influencerTab.click();
    await objects.influencerItem.first().waitFor({ state: 'visible', timeout: 180000 });
    const numberOfInfluencers = await objects.influencerItem.count();
    expect(numberOfInfluencers).toBe(3);

    // Delete project after test
    await objects.btnHome.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    await common.deleteFirstProject();
  });


  test('Project_3: Ask Agent to create a new project and assign team member', async ({ page, browser }) => {
    const { objects, common } = await setup(page);

   // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project
    await common.createProjectViaAgent(PROMPT_SAMSUNG);

    // Add team member
    await objects.btnAddTeamMember.waitFor({ state: 'visible' });
    await objects.btnAddTeamMember.click();
    await common.addTeamMember(MEMBER, MEMBER_NAME);
    await page.waitForTimeout(3000);

    await objects.btnLetRoll.click();
    await objects.chatbotDataGenerated.waitFor({ state: 'visible', timeout: 240000 });

    // Go back to dashboard and update the project name to a unique timestamped value
    const updatedProjectName = await updateProjectNameWithTimestamp(page, objects, common);

    // Login again with member account in a new browser context
    const memberContext = await browser.newContext({ viewport: null });
    const memberPage = await memberContext.newPage();
    const memberCommon = new CommonFunctions(memberPage);
    const memberObjects = new ProjectPageObjects(memberPage);

    await memberCommon.login(HOST, MEMBER, PASSSWORD);

    // Verify member can see the project with the updated name
    await memberCommon.verifyProjectNameExists(updatedProjectName);

    // Open the project (Briefing module)
    await memberPage.getByText(updatedProjectName, { exact: true }).click();
    await memberPage.waitForTimeout(5000);

    // Verify member can update Briefing module
    const keyTalkingPoints = memberPage.locator('div:has-text("Key Talking Points") ol').first();
    await keyTalkingPoints.waitFor({ state: 'visible', timeout: 10000 });
    const keyTalkingPointsBefore = (await keyTalkingPoints.innerText()).trim();

    await chatBriefingReviseKeyTalkingPoints(memberPage, memberObjects);

    // Verify Key talking points are updated
    await memberObjects.reGenLoadingKeyTalkingPoint.first().waitFor({ state: 'visible', timeout: 5000 });
    await memberObjects.reGenLoadingKeyTalkingPoint.first().waitFor({ state: 'hidden', timeout: 30000 });
    const keyTalkingPointsAfter = (await keyTalkingPoints.innerText()).trim();
    expect(keyTalkingPointsAfter).not.toBe(keyTalkingPointsBefore);

    // Navigate to Mindsets module
    await memberObjects.leftMenu.hover();
    await memberPage.waitForTimeout(1000);
    await expect(memberObjects.menuMindsets).toBeVisible();
    await memberObjects.menuMindsets.click();
    await memberObjects.mindsetItem.first().waitFor({ state: 'visible', timeout: 180000 });

    // Verify normal member can update Mindsets module
    await memberCommon.chatMindsetCreate(PROMPT_CREATE_MINDSET, true);

    // verify new mindset is created
    await memberObjects.genNewMindsetLoading.first().waitFor({ state: 'visible', timeout: 15000 });
    await memberObjects.genNewMindsetLoading.first().waitFor({ state: 'hidden', timeout: 90000 });
    await memberPage.waitForTimeout(3000);

    // Verify AI replies with the success message (mindset name is random, so we only check the static part)
    await expect(
      memberPage.getByText('has been created successfully. You are now ready to embark on your new journey').last()
    ).toBeVisible({ timeout: 60000 });

    // Go back to Mindsets overview and check there are 4 mindsets total
    await memberObjects.btnBackToMindsetOverview.click();
    await memberPage.waitForTimeout(2000);
    const mindsetCountAfter = await memberObjects.mindsetItem.count();
    expect(mindsetCountAfter).toBe(4);

    await memberContext.close();

    // Delete project after test (owner page is still on dashboard)
    await common.deleteFirstProject();
  });


  test('Project_5: Create Proposal Response', async ({ page }) => {
    const { objects, common } = await setup(page);

    // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project via Proposal Response
    await objects.btnCreateNewWorkspace.click();
    await objects.btnProposalResponse.waitFor({ state: 'visible' });
    await objects.btnProposalResponse.click();
    await page.waitForTimeout(3000);
    await objects.txtAgent.click();
    await objects.txtAgent.fill(PROMPT_UNILEVER);
    await page.waitForTimeout(1000);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);

    await objects.btnBringMeToProject.waitFor({ state: 'visible' });
    await page.waitForTimeout(3000);
    await objects.btnBringMeToProject.click();
    await page.waitForTimeout(3000);
    await objects.btnLetRoll.click();
    await objects.chatbotDataGenerated.waitFor({ state: 'visible', timeout: 240000 });

    // Delete project after test
    await objects.btnHome.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    await common.deleteFirstProject();
  });


  test('Project_6: Create Project Delivery', async ({ page }) => {
    const { objects, common } = await setup(page);

    // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project via Project Delivery
    await objects.btnCreateNewWorkspace.click();
    await objects.btnProjectDelivery.waitFor({ state: 'visible' });
    await objects.btnProjectDelivery.click();
    await page.waitForTimeout(3000);
    await objects.txtAgent.click();
    await objects.txtAgent.fill(PROMPT_TOYOTA);
    await page.waitForTimeout(1000);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);

    await objects.btnBringMeToProject.waitFor({ state: 'visible' });
    await page.waitForTimeout(3000);
    await objects.btnBringMeToProject.click();
    await page.waitForTimeout(3000);
    await objects.btnLetRoll.click();
    await objects.chatbotDataGenerated.waitFor({ state: 'visible', timeout: 240000 });

    // Delete project after test
    await objects.btnHome.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    await common.deleteFirstProject();
  });


  test('Project_7: Create project from scratch', async ({ page }) => {
    const { objects, common } = await setup(page);

    // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Open preset-kit popup and choose Start from Scratch
    await objects.btnCreateNewWorkspace.click();
    await objects.btnStartFromScratch.waitFor({ state: 'visible' });
    await objects.btnStartFromScratch.click();
    await page.waitForTimeout(3000);

    // Fill project data (Client name, Focus market, Service category are searchable dropdowns)
    await objects.txtClientName.waitFor({ state: 'visible' });
    await objects.txtClientName.fill('Coca Cola');
    await page.waitForTimeout(1500);
    await objects.dropdownOption('Coca Cola').click();

    await objects.ddFocusMarket.click();
    await objects.focusMarketSearch.waitFor({ state: 'visible' });
    await objects.focusMarketSearch.fill('AMERICAS');
    await page.waitForTimeout(1000);
    await objects.focusMarketOption('AMERICAS').click();
    await page.waitForTimeout(500);

    await objects.txtServiceCategory.fill('Beverages');
    await page.waitForTimeout(1500);
    await objects.dropdownOption('Beverages').click();

    await objects.txtProjectObjective.fill('Increase sale revenue in Americas market');

    // Build the project
    await objects.btnBuildProject.click();
    await page.waitForTimeout(3000);

    // Add team member
    await objects.btnAddTeamMemberFromScratch.waitFor({ state: 'visible' });
    await objects.btnAddTeamMemberFromScratch.click();
    await common.addTeamMember(MEMBER, MEMBER_NAME);
    await page.waitForTimeout(3000);

    // Done and go to project
    await objects.btnDoneAndGoToProject.waitFor({ state: 'visible' });
    await objects.btnDoneAndGoToProject.click();
    await objects.chatbotDataGenerated.waitFor({ state: 'visible', timeout: 240000 });

    // Delete project after test
    await objects.btnHome.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    await common.deleteFirstProject();
  });


  test('Project_8: Create project from file', async ({ page }) => {
    const { objects, common } = await setup(page);
    const filePath = 'uploaded files/LOREAL_LSS Mock_Persona.pdf';

    // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Open preset-kit popup
    await objects.btnCreateNewWorkspace.click();
    await objects.btnProposalResponse.waitFor({ state: 'visible' });

    // Upload file from device (as SOW) — setInputFiles directly on hidden input, no need to click the button
    await objects.iconUploadFile.click();
    await objects.btnUploadFromDeviceSOW.waitFor({ state: 'visible' });
    await page.locator("//input[@type='file' and @accept='application/pdf']").first().setInputFiles(filePath);
    await page.waitForTimeout(3000);
    await objects.btnUploadFile.waitFor({ state: 'visible' });
    await objects.btnUploadFile.click();
    await page.waitForTimeout(3000);

    // Wait for AI loading skeleton to appear then disappear (then 2s for the question to fully render)
    const aiLoadingSkeleton = page.locator('.skeleton').first();
    await aiLoadingSkeleton.waitFor({ state: 'visible', timeout: 30000 });
    await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 60000 });

    // Ask agent to create project from uploaded file
    await objects.txtAgent.click();
    await objects.txtAgent.fill('yes, create project for it');
    await page.waitForTimeout(1000);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);

    await objects.btnBringMeToProject.waitFor({ state: 'visible' });
    await page.waitForTimeout(3000);
    await objects.btnBringMeToProject.click();
    await page.waitForTimeout(3000);
    await objects.btnLetRoll.click();
    await objects.chatbotDataGenerated.waitFor({ state: 'visible', timeout: 240000 });

    // Delete project after test
    await objects.btnHome.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    await common.deleteFirstProject();
  });

  test('Project_12+15: RD Group - Public workspace for non-members', async ({ page, browser }) => {
    test.setTimeout(420000); // 7 minutes for this multi-context test
    const { objects, common } = await setup(page);

   // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project
    await objects.btnCreateNewWorkspace.click();
    await objects.btnProposalResponse.waitFor({ state: 'visible' });
    await objects.txtAgent.fill(PROMPT_SAMSUNG);
    await objects.txtAgent.press('Enter');
    await page.waitForTimeout(3000);

    await objects.btnBringMeToProject.waitFor({ state: 'visible' });
    await page.waitForTimeout(3000);
    await objects.btnBringMeToProject.click();
    await page.waitForTimeout(3000);
    await objects.btnLetRoll.click();
    await objects.chatbotDataGenerated.waitFor({ state: 'visible', timeout: 240000 });

    // Go back to dashboard and update the project name to a unique timestamped value
    const updatedProjectName = await updateProjectNameWithTimestamp(page, objects, common);

    // Wait for home page to fully load after saving the project name
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });

    // Enable RD Group visibility
    await openManageTeamMembers(page, objects);
    await objects.btnRdGroup.waitFor({ state: 'visible' });
    await objects.btnRdGroup.click();
    await objects.btnSave.click();
    await objects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });
    await page.waitForTimeout(2000);

    // Login with normal account in a new browser context
    const memberContext = await browser.newContext({ viewport: null });
    const memberPage = await memberContext.newPage();
    const memberCommon = new CommonFunctions(memberPage);
    const memberObjects = new ProjectPageObjects(memberPage);

    await memberCommon.login(HOST, MEMBER, PASSSWORD);

    // Verify user can see the project with the updated name
    await memberCommon.verifyProjectNameExists(updatedProjectName);

   // Open the project (Briefing module)
    await memberPage.getByText(updatedProjectName, { exact: true }).click();
    await memberPage.waitForTimeout(5000);

    // Verify normal member can not update Briefing module
    await chatBriefingReviseKeyTalkingPoints(memberPage, memberObjects);

    // Verify AI replies with a "no permission to modify this workspace" message
    await expect(
      memberPage.getByText('It looks like you might not have the permissions needed to modify this workspace.').last()
    ).toBeVisible({ timeout: 60000 });

    // Navigate to Mindsets module
    await memberObjects.leftMenu.hover();
    await memberPage.waitForTimeout(1000);
    await expect(memberObjects.menuMindsets).toBeVisible();
    await memberObjects.menuMindsets.click();
    await memberObjects.mindsetItem.first().waitFor({ state: 'visible', timeout: 180000 });

    // Verify normal member can not update Mindsets module
    await memberCommon.chatMindsetCreate(PROMPT_CREATE_MINDSET, false);

    // Verify AI replies with a "no permission to modify this workspace" message
    await expect(
      memberPage.getByText('It looks like you might not have the permissions needed to modify this workspace').last()
    ).toBeVisible({ timeout: 60000 });

   
    // Back to main user (Thao Lai) and turn OFF RD Group visibility
    await openManageTeamMembers(page, objects);
    await objects.btnRdGroup.waitFor({ state: 'visible' });
    await objects.btnRdGroup.click();
    await objects.btnSave.click();
    await objects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });
    await page.waitForTimeout(2000);

    // Switch back to member browser, refresh, and verify the project is no longer visible
    await memberPage.reload();
    await memberPage.locator('.bg-surface-neutral-primary').first().waitFor({ state: 'visible', timeout: 60000 });
    await expect(memberPage.locator(`text=${updatedProjectName}`)).toBeHidden({ timeout: 20000 });

    await memberContext.close();

    // Delete project after test (owner page is still on dashboard)
    await common.deleteFirstProject();
  });

  test('Project_13+14: RD Group - Public workspace for members', async ({ page, browser }) => {
    test.setTimeout(420000); // 7 minutes for this multi-context test
    const { objects, common } = await setup(page);

   // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project
    await common.createProjectViaAgent(PROMPT_SAMSUNG);

    // Go back to dashboard and update the project name to a unique timestamped value
    const updatedProjectName = await updateProjectNameWithTimestamp(page, objects, common);

    // Wait for home page to fully load after saving the project name
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });

    // Open Manage Team Members popup once: add member + enable RD Group, then Save
    await openManageTeamMembers(page, objects);
    await objects.txtAddTeamMember.waitFor({ state: 'visible', timeout: 10000 });
    await objects.txtAddTeamMember.fill(MEMBER);
    await page.waitForTimeout(3000);
    await objects.teamMemberOption(MEMBER_NAME).click();
    await objects.btnRdGroup.waitFor({ state: 'visible' });
    await objects.btnRdGroup.click();
    await objects.btnSave.click();
    await objects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });
    await page.waitForTimeout(2000);

    // Login with member account in a new browser context
    const memberContext = await browser.newContext({ viewport: null });
    const memberPage = await memberContext.newPage();
    const memberCommon = new CommonFunctions(memberPage);
    const memberObjects = new ProjectPageObjects(memberPage);

    await memberCommon.login(HOST, MEMBER, PASSSWORD);

    // Verify member can see the project with the updated name
    await memberCommon.verifyProjectNameExists(updatedProjectName);

    // Open the project (Briefing module)
    await memberPage.getByText(updatedProjectName, { exact: true }).click();
    await memberPage.waitForTimeout(5000);

    // Verify normal member can update Briefing module
    const keyTalkingPoints = memberPage.locator('div:has-text("Key Talking Points") ol').first();
    await keyTalkingPoints.waitFor({ state: 'visible', timeout: 10000 });
    const keyTalkingPointsBefore = (await keyTalkingPoints.innerText()).trim();

    await chatBriefingReviseKeyTalkingPoints(memberPage, memberObjects);

    await memberObjects.reGenLoadingKeyTalkingPoint.first().waitFor({ state: 'visible', timeout: 5000 });
    await memberObjects.reGenLoadingKeyTalkingPoint.first().waitFor({ state: 'hidden', timeout: 30000 });
    const keyTalkingPointsAfter = (await keyTalkingPoints.innerText()).trim();
    expect(keyTalkingPointsAfter).not.toBe(keyTalkingPointsBefore);

    // Navigate to Mindsets module
    await memberObjects.leftMenu.hover();
    await memberPage.waitForTimeout(1000);
    await expect(memberObjects.menuMindsets).toBeVisible();
    await memberObjects.menuMindsets.click();
    await memberObjects.mindsetItem.first().waitFor({ state: 'visible', timeout: 180000 });

    // Verify member can update Mindsets module
    await memberCommon.chatMindsetCreate(PROMPT_CREATE_MINDSET, true);

    await memberObjects.genNewMindsetLoading.first().waitFor({ state: 'visible', timeout: 15000 });
    await memberObjects.genNewMindsetLoading.first().waitFor({ state: 'hidden', timeout: 90000 });
    await memberPage.waitForTimeout(3000);

    // Verify AI replies with the success message (mindset name is random, so we only check the static part)
    await expect(
      memberPage.getByText('has been created successfully. You are now ready to embark on your new journey').last()
    ).toBeVisible({ timeout: 60000 });

    // Go back to Mindsets overview and check there are 4 mindsets total
    await memberObjects.btnBackToMindsetOverview.click();
    await memberPage.waitForTimeout(2000);
    const mindsetCountAfter = await memberObjects.mindsetItem.count();
    expect(mindsetCountAfter).toBe(4);

    // Back to main user (Thao Lai) and remove member from the project
    await openManageTeamMembers(page, objects);
    await objects.btnRemoveMember.first().waitFor({ state: 'visible', timeout: 10000 });
    await objects.btnRemoveMember.first().click();
    await objects.btnSave.click();
    await objects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });
    await page.waitForTimeout(2000);

    // Now member becomes a normal user
    // Switch back to member browser, refresh, and verify user can still see the project (RD Group still on)
    await memberObjects.btnHome.click();
    await memberPage.locator('.bg-surface-neutral-primary').first().waitFor({ state: 'visible', timeout: 60000 });
    await expect(memberPage.getByText(updatedProjectName).first()).toBeVisible({ timeout: 20000 });

    // Re-open the project as a normal (non-member) user
    await memberPage.getByText(updatedProjectName, { exact: true }).click();
    await memberPage.waitForTimeout(5000);

    // Verify user can not update Briefing module
    await chatBriefingReviseKeyTalkingPoints(memberPage, memberObjects);
    await expect(
      memberPage.getByText('It looks like you might not have the permissions needed to modify this workspace.').last()
    ).toBeVisible({ timeout: 60000 });

    // Verify user can not update Mindsets module
    await memberObjects.leftMenu.hover();
    await memberPage.waitForTimeout(1000);
    await expect(memberObjects.menuMindsets).toBeVisible();
    await memberObjects.menuMindsets.click();
    await memberObjects.mindsetItem.first().waitFor({ state: 'visible', timeout: 180000 });
    await memberCommon.chatMindsetCreate(PROMPT_CREATE_MINDSET, false);
    await expect(
      memberPage.getByText('It looks like you might not have the permissions needed to modify this workspace').last()
    ).toBeVisible({ timeout: 60000 });

    await memberContext.close();

    // Delete project after test (owner page is still on dashboard)
    await common.deleteFirstProject();
  });

 test('Project_16: RD Group - Public workspace for manager', async ({ page, browser }) => {
    test.setTimeout(420000); // 7 minutes for this multi-context test
    const { objects, common } = await setup(page);

   // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project
    await common.createProjectViaAgent(PROMPT_PEPSI);

    // Go back to dashboard and update the project name to a unique timestamped value
    const updatedProjectName = await updateProjectNameWithTimestamp(page, objects, common);

    // Wait for home page to fully load after saving the project name
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });

    // Enable RD Group visibility
    await openManageTeamMembers(page, objects);
    await objects.btnRdGroup.waitFor({ state: 'visible' });
    await objects.btnRdGroup.click();
    await objects.btnSave.click();
    await objects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });
    await page.waitForTimeout(2000);

    // Login with manager account in a new browser context
    const managerContext = await browser.newContext({ viewport: null });
    const managerPage = await managerContext.newPage();
    const managerCommon = new CommonFunctions(managerPage);
    const managerObjects = new ProjectPageObjects(managerPage);

    await managerCommon.login(HOST, MANAGER, PASSSWORD);

    // Verify manager can see the project with the updated name
    await managerCommon.verifyProjectNameExists(updatedProjectName);

    // Back to main user (Thao Lai) and turn OFF RD Group visibility
    await openManageTeamMembers(page, objects);
    await objects.btnRdGroup.waitFor({ state: 'visible' });
    await objects.btnRdGroup.click();
    await objects.btnSave.click();
    await objects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });
    await page.waitForTimeout(2000);

    // Switch back to manager browser, refresh, and verify the project is still visible
    await managerPage.reload();
    await managerPage.locator('.bg-surface-neutral-primary').first().waitFor({ state: 'visible', timeout: 60000 });
    await expect(managerPage.getByText(updatedProjectName).first()).toBeVisible({ timeout: 20000 });

    // Open the project (Briefing module)
    await managerPage.getByText(updatedProjectName, { exact: true }).click();
    await managerPage.waitForTimeout(5000);

    // Verify manager can not update Briefing module
    await chatBriefingReviseKeyTalkingPoints(managerPage, managerObjects);

    // Verify AI replies with a "no permission to modify this workspace" message
    await expect(
      managerPage.getByText('It looks like you might not have the permissions needed to modify this workspace.').last()
    ).toBeVisible({ timeout: 60000 });

    // Navigate to Mindsets module
    await managerObjects.leftMenu.hover();
    await managerPage.waitForTimeout(1000);
    await expect(managerObjects.menuMindsets).toBeVisible();
    await managerObjects.menuMindsets.click();
    await managerObjects.mindsetItem.first().waitFor({ state: 'visible', timeout: 180000 });

    // Verify manager can not update Mindsets module
    await managerCommon.chatMindsetCreate(PROMPT_CREATE_MINDSET, false);

    // Verify AI replies with a "no permission to modify this workspace" message
    await expect(
      managerPage.getByText('It looks like you might not have the permissions needed to modify this workspace').last()
    ).toBeVisible({ timeout: 60000 });
    
    // Manager adds themselves to the project from Manage Team Members popup, then Save
    await managerObjects.btnHome.click();
    await managerObjects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    await openManageTeamMembers(managerPage, managerObjects);
    await managerObjects.txtAddTeamMember.waitFor({ state: 'visible', timeout: 10000 });
    await managerObjects.txtAddTeamMember.fill(MANAGER);
    await managerPage.waitForTimeout(3000);
    await managerObjects.teamMemberOption(MANAGER_NAME).click();
    await managerObjects.btnSave.click();
    await managerObjects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });
    await managerPage.waitForTimeout(2000);  

    // Re-open the project as a member user
    await managerPage.getByText(updatedProjectName, { exact: true }).click();
    await managerPage.waitForTimeout(5000);

    // Verify manager can update Briefing module
    const keyTalkingPoints = managerPage.locator('div:has-text("Key Talking Points") ol').first();
    await keyTalkingPoints.waitFor({ state: 'visible', timeout: 10000 });
    const keyTalkingPointsBefore = (await keyTalkingPoints.innerText()).trim();

    //const aiLoadingSkeleton = managerPage.locator('.skeleton').first();
    await chatBriefingReviseKeyTalkingPoints(managerPage, managerObjects);

    await managerObjects.reGenLoadingKeyTalkingPoint.first().waitFor({ state: 'visible', timeout: 5000 });
    await managerObjects.reGenLoadingKeyTalkingPoint.first().waitFor({ state: 'hidden', timeout: 30000 });
    const keyTalkingPointsAfter = (await keyTalkingPoints.innerText()).trim();
    expect(keyTalkingPointsAfter).not.toBe(keyTalkingPointsBefore);

    // Navigate to Mindsets module
    await managerObjects.leftMenu.hover();
    await managerPage.waitForTimeout(1000);
    await expect(managerObjects.menuMindsets).toBeVisible();
    await managerObjects.menuMindsets.click();
    await managerObjects.mindsetItem.first().waitFor({ state: 'visible', timeout: 180000 });

    // Verify manager can update Mindsets module
    await managerCommon.chatMindsetCreate(PROMPT_CREATE_MINDSET, true);

    await managerObjects.genNewMindsetLoading.first().waitFor({ state: 'visible', timeout: 15000 });
    await managerObjects.genNewMindsetLoading.first().waitFor({ state: 'hidden', timeout: 90000 });
    await managerPage.waitForTimeout(3000);

    // Verify AI replies with the success message (mindset name is random, so we only check the static part)
    await expect(
      managerPage.getByText('has been created successfully. You are now ready to embark on your new journey').last()
    ).toBeVisible({ timeout: 60000 });

    // Go back to Mindsets overview and check there are 4 mindsets total
    await managerObjects.btnBackToMindsetOverview.click();
    await managerPage.waitForTimeout(2000);
    const mindsetCountAfter = await managerObjects.mindsetItem.count();
    expect(mindsetCountAfter).toBe(4);

    await managerContext.close();

    // Delete project after test (owner page is still on dashboard)
    await common.deleteFirstProject();
  });

  test('Project_17: Ask Agent to create a new project WITHOUT Ambition module', async ({ page }) => {
    const { objects, common } = await setup(page);

    // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create new project
    await objects.btnCreateNewWorkspace.click();
    await objects.btnProposalResponse.waitFor({ state: 'visible' });
    await objects.txtAgent.fill(PROMPT_TOYOTA);
    await objects.txtAgent.press('Enter');
    await page.waitForTimeout(3000);

    await objects.btnBringMeToProject.waitFor({ state: 'visible' });
    await objects.checkboxAmbition.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    await objects.checkboxAmbition.click();
    await page.waitForTimeout(2000);
    await objects.btnBringMeToProject.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    await objects.btnBringMeToProject.click();
    await page.waitForTimeout(3000);
    await objects.btnLetRoll.waitFor({ state: 'visible' });
    await objects.btnLetRoll.click();
    await objects.chatbotDataGenerated.waitFor({ state: 'visible', timeout: 240000 });

    // Check if Ambition module is NOT created along with the project
    await objects.leftMenu.hover();
    await page.waitForTimeout(1000);
    await expect(objects.menuAmbition).not.toBeVisible({ timeout: 3000 });

    // Turn on Ambition
    await objects.btnSeeAllMeodules.click();
    await page.waitForTimeout(3000); // Wait for toolbox to appear
    await objects.btnAmbitionOff.scrollIntoViewIfNeeded();
    await objects.btnAmbitionOff.click();
    await objects.btnSet.click();
    await expect(objects.rdToolboxPopup).not.toBeVisible();

    // Ensure Ambition module is opened.
    await objects.leftMenu.hover();
    await page.waitForTimeout(1000);
    await objects.menuAmbition.click();
    await expect(objects.ambitionPageTitle).toBeVisible({ timeout: 3000 });

    // Delete project after test
    await objects.btnHome.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    await common.deleteFirstProject();
  });

});
