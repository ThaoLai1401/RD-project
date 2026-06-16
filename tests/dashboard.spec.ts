import { test, expect, Page, BrowserContext } from '@playwright/test';
import path from 'path';
import { ProjectPageObjects } from '../resources/pageObjects';
import { CommonFunctions } from '../resources/commonFunctions';

const HOST = 'https://rd-stage.web.app/';
const USER_NAME = 'thao.lai@ogilvy.com';
const PASSSWORD = 'PassW0rd2024#';
const MEMBER = 'quanghien.nguyen@verticurl.com';
const MEMBER_NAME = 'Hien Quang';
const MANAGER = 'minhkhoa.nguyen@ogilvy.com';
const FORM_FEEDBACK = 'https://forms.office.com/pages/responsepage.aspx';

const DEFAULT_PROJECT_AVATAR = 'testing_default_profile.png';
const PROJECT_AVATAR_PATH = path.join(process.cwd(), 'uploaded files', DEFAULT_PROJECT_AVATAR);
let updatedProjectName = '';

async function setup(page: Page) {
  const objects = new ProjectPageObjects(page);
  const common = new CommonFunctions(page);
  return { objects, common };
}

async function openEditProject(page: Page, objects: ProjectPageObjects) {
  const common = new CommonFunctions(page);
  await common.openProjectActions();
  await objects.btnEditProject.first().waitFor({ state: 'visible', timeout: 10000 });
  await objects.btnEditProject.first().click();
}

async function openManageTeamMembers(page: Page, objects: ProjectPageObjects) {
  const common = new CommonFunctions(page);
  await common.openProjectActions();
  await objects.btnManageTeamMember.waitFor({ state: 'visible', timeout: 10000 });
  await objects.btnManageTeamMember.click();
}

async function verifyNoProjectName(page: Page, projectName: string) {
  await expect(page.locator('body')).not.toContainText(projectName);
  await page.waitForTimeout(5000);
}

async function verifyProjectNameExists(page: Page, projectName: string) {
  await expect(page.locator('body')).toContainText(projectName, { timeout: 20000 });
}

async function addTeamMember(page: Page, objects: ProjectPageObjects, memberName: string) {
  const common = new CommonFunctions(page);
  await common.addTeamMember(memberName, MEMBER_NAME);
}

async function editProjectAvatar(page: Page) {
  await page.locator("//input[@placeholder='Project Name']").waitFor({ state: 'visible', timeout: 10000 });
  await page.locator("//input[@type='file' and string-length(@id) > 0]").setInputFiles(PROJECT_AVATAR_PATH);
  await page.waitForTimeout(2000);
}

async function verifyEditProjectAvatar(page: Page) {
  await page.locator("//p[.=' Save ']").waitFor({ state: 'hidden', timeout: 20000 });
  await expect(page.locator(`//img[contains(@src, '${DEFAULT_PROJECT_AVATAR}')]`).first()).toBeVisible({ timeout: 10000 });
  await page.waitForTimeout(5000);
}

async function windowCountShouldBe(page: Page, expected: number) {
  await expect.poll(async () => page.context().pages().length).toBe(expected);
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

test.describe.serial('Dashboard Suite', () => {
  test.setTimeout(240000);

  let flowContext: BrowserContext;
  let flowPage: Page;
  let flowObjects: ProjectPageObjects;
  let flowCommon: CommonFunctions;

  // beforeAll: Runs ONCE before all tests in this describe block.
  // Purpose: Creates a new browser context and page, initializes page objects, and logs into the app.
  // Shares a single session across the entire test suite — saves time by avoiding repeated logins.
  test.beforeAll(async ({ browser }) => {
    flowContext = await browser.newContext({ viewport: null });
    flowPage = await flowContext.newPage();
    const setupResult = await setup(flowPage);
    flowObjects = setupResult.objects;
    flowCommon = setupResult.common;
    await flowCommon.login(HOST, USER_NAME, PASSSWORD);
  });

  // afterAll: Runs ONCE after all tests in this describe block have finished.
  // Purpose: Closes the browser context to free up resources and prevent memory leaks.
  test.afterAll(async () => {
    await flowContext.close();
  });

  test('Dashboard_1: Update project logo', async () => {
    const page = flowPage;
    const objects = flowObjects;

    await openEditProject(page, objects);

    await editProjectAvatar(page);
    await objects.btnSave.click();
    await verifyEditProjectAvatar(page);
  });

  test('Dashboard_2: Update project name', async () => {
    const page = flowPage;
    const objects = flowObjects;

    updatedProjectName = await flowCommon.editFirstProjectNameWithTimestamp();
  });

    test('Dashboard_3: Add team member', async ({ browser }) => {
      const page = flowPage;
      const objects = flowObjects;
     // Ensure that the project name has been updated in the previous test
     expect(updatedProjectName).not.toBe(''); 

     // Add member to project
     await openManageTeamMembers(page, objects);
     await addTeamMember(page, objects, MEMBER);

     // Login with member and verify project name on member
     const memberContext = await browser.newContext({ viewport: null });
     const memberPage = await memberContext.newPage();
     const memberCommon = new CommonFunctions(memberPage);
     await memberCommon.login(HOST, MEMBER, PASSSWORD);
     await verifyProjectNameExists(memberPage, updatedProjectName);
     await memberContext.close();
  });

  test('Dashboard_4: Remove team member', async ({ browser }) => {
    const page = flowPage;
    const objects = flowObjects;
    expect(updatedProjectName).not.toBe('');

    await openManageTeamMembers(page, objects);
    await objects.btnRemoveMember.waitFor({ state: 'visible', timeout: 10000 });
    await objects.btnRemoveMember.click();
    await page.waitForTimeout(5000);
    await objects.btnSave.click();
    await objects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });

    const memberContext = await browser.newContext({ viewport: null });
    const memberPage = await memberContext.newPage();
    const memberCommon = new CommonFunctions(memberPage);
    await memberCommon.login(HOST, MEMBER, PASSSWORD);
    await verifyNoProjectName(memberPage, updatedProjectName);
    await memberContext.close();
  });

  test('Dashboard_5: Mark ongoing project to completed', async () => {
    const page = flowPage;
    const objects = flowObjects;

    // Ensure updated project name is used
    expect(updatedProjectName).not.toBe('');

    await flowCommon.openProjectActions();
    await page.locator("//li[.=' Mark as completed ']").click();
    await page.waitForLoadState(); 

    // Verify Mark as completed option is no longer visible after action
    await flowCommon.openProjectActions();
    await expect(page.locator("//li[.=' Mark as completed ']")).not.toBeVisible();

    // Verify project is moved to Completed tab
    await objects.btnAllWorkspaces.click();
    await page.waitForTimeout(3000);
    await objects.btnCompleted.click();
    await page.waitForTimeout(3000);
    await expect(page.locator('body')).toContainText(updatedProjectName);
  });

  test('Dashboard_8: Mark completed project to archived', async () => {
    const page = flowPage;
    const objects = flowObjects;

    // Ensure updated project name is used
    expect(updatedProjectName).not.toBe('');

    await flowCommon.openProjectActions();
    await page.locator("//li[.=' Move to archive ']").click();
    await objects.archivePopup.waitFor({ state: 'visible', timeout: 5000 });
    await objects.btnArchiveDone.click();
    await page.waitForLoadState();
    
    // Verify project has left the Completed tab
    await verifyNoProjectName(page, updatedProjectName); 

    // Verify project is moved to Archived tab
    await objects.btnAllWorkspaces.click();
    await page.waitForTimeout(3000);
    await objects.btnArchived.click();
    await page.waitForTimeout(3000);
    await expect(page.locator('body')).toContainText(updatedProjectName);
  });

  test('Dashboard_10: Mark archived project to ongoing', async () => {
    const page = flowPage;
    const objects = flowObjects;

    // Ensure updated project name is used
    expect(updatedProjectName).not.toBe('');

    await flowCommon.openProjectActions();
    await page.locator("//li[.=' Mark as ongoing ']").click();
    await page.waitForLoadState();
    
    // Verify project has left the Archived tab
    await verifyNoProjectName(page, updatedProjectName); 

    // Verify project is moved to Ongoing tab
    await objects.btnAllWorkspaces.click();
    await page.waitForTimeout(3000);
    await objects.btnOnGoing.click();
    await page.waitForTimeout(3000);
    await expect(page.locator('body')).toContainText(updatedProjectName);
  });

  test('Dashboard_7: Mark ongoing project to archived', async () => {
   const page = flowPage;
   const objects = flowObjects;

    // Ensure updated project name is used
    expect(updatedProjectName).not.toBe('');

    await flowCommon.openProjectActions();
    await page.locator("//li[.=' Move to archive ']").click();
    await objects.archivePopup.waitFor({ state: 'visible', timeout: 5000 });
    await objects.btnArchiveDone.click();
    await page.waitForLoadState();
    
    // Verify project has left the Ongoing tab
    await verifyNoProjectName(page, updatedProjectName); 

    // Verify project is moved to Archived tab
    await objects.btnAllWorkspaces.click();
    await page.waitForTimeout(3000);
    await objects.btnArchived.click();
    await page.waitForTimeout(3000);
    await expect(page.locator('body')).toContainText(updatedProjectName);
  });

  test('Dashboard_6: Mark archived project to completed', async () => {
    const page = flowPage;
    const objects = flowObjects;

    // Ensure updated project name is used
    expect(updatedProjectName).not.toBe('');

    await flowCommon.openProjectActions();
    await page.locator("//li[.=' Mark as completed ']").click();
    await page.waitForLoadState();
    
    // Verify project has left the Archived tab
    await verifyNoProjectName(page, updatedProjectName); 

    // Verify project is moved to Completed tab
    await objects.btnAllWorkspaces.click();
    await page.waitForTimeout(3000);
    await objects.btnCompleted.click();
    await page.waitForTimeout(3000);
    await expect(page.locator('body')).toContainText(updatedProjectName);
  });

  test('Dashboard_9: Mark completed project to ongoing', async () => {
    const page = flowPage;
    const objects = flowObjects;

    // Ensure updated project name is used
    expect(updatedProjectName).not.toBe('');

    await flowCommon.openProjectActions();
    await page.locator("//li[.=' Mark as ongoing ']").click();
    await page.waitForLoadState();
    
    // Verify project has left the Completed tab
    await verifyNoProjectName(page, updatedProjectName); 

    // Verify project is moved to Ongoing tab
    await objects.btnAllWorkspaces.click();
    await page.waitForTimeout(3000);
    await objects.btnOnGoing.click();
    await page.waitForTimeout(3000);
    await expect(page.locator('body')).toContainText(updatedProjectName);
  });

  test('Dashboard_14: Search a project', async () => {
    const page = flowPage;
    const objects = flowObjects;

    expect(updatedProjectName).not.toBe('');

    // Return to All projects tab
    await objects.btnAllWorkspaces.click();
    await page.waitForTimeout(3000);
    await objects.btnAll.click();
    await page.waitForTimeout(3000);

    await objects.searchTextbox.fill(`${updatedProjectName} not exist`);
    await page.waitForTimeout(1000);
    await objects.searchResultLabel.waitFor({ state: 'visible' });
    await expect(objects.searchResultLabel).toHaveText(`There are 0 results with the keyword “${updatedProjectName} not exist”`);

    await objects.searchTextbox.fill(updatedProjectName);
    await page.waitForTimeout(1000);
    await objects.searchResultLabel.waitFor({ state: 'visible' });
    await expect(objects.searchResultLabel).toHaveText(`There is 1 result with the keyword “${updatedProjectName}”`);
  });

  test('Dashboard_18: Verify left menu', async () => {
    const page = flowPage;
    const objects = flowObjects;

    await objects.searchTextbox.clear();
    await objects.reGenLoadingKeyTalkingPoint.waitFor({ state: 'hidden', timeout: 60000 });

    // Click the project with updatedProjectName
    await page.getByText(updatedProjectName, { exact: true }).click();
    await page.waitForTimeout(5000);
    await objects.leftMenu.hover();

    // Verify the visibility of modules in the left menu
    await expect(objects.menuBriefing).toBeVisible();
    await expect(objects.menuAmbition).toBeVisible();
    await expect(objects.menuMindsets).toBeVisible();
    await expect(objects.menuEcosystems).toBeVisible();
    await expect(objects.menuRelationshipPlatform).toBeVisible();

    await objects.btnSeeAllMeodules.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    await expect(objects.menuRelationshipBlueprint).toBeVisible();
    await expect(objects.menuExperienceMap).toBeVisible();
    await expect(objects.menuEnablementPlan).toBeVisible();
    await expect(objects.menuAudienceFramework).toBeVisible();
    await expect(objects.menuImpactFramework).toBeVisible();

    // Return to home
    await objects.btnHome.first().click();
    await page.locator('.bg-surface-neutral-primary').first().waitFor({ state: 'visible', timeout: 60000 });
  });

  test('Dashboard_11+12: Delete a project', async () => {
    const page = flowPage;
    const objects = flowObjects;
    const context = flowContext;

    await expect.poll(async () => context.pages().length).toBeGreaterThan(0);

    await objects.searchTextbox.fill(updatedProjectName);
    await page.waitForTimeout(1000);

    await flowCommon.openProjectActions();
    await objects.btnDeleteProject.click();
    await objects.deleteProjectPopup.waitFor({ state: 'visible', timeout: 5000 });
    await objects.btnCancelDelete.click();
    await page.waitForTimeout(1000);

    await flowCommon.openProjectActions();
    await objects.btnDeleteProject.click();
    await objects.deleteProjectPopup.waitFor({ state: 'visible', timeout: 5000 });
    await objects.btnConfirmDelete.click();
    await page.waitForTimeout(3000);

    await objects.searchResultLabel.waitFor({ state: 'visible' });
    await expect(objects.searchResultLabel).toHaveText(`There are 0 results with the keyword “${updatedProjectName}”`);
  });

    test('Dashboard_15: Update user photo', async () => {
    const page = flowPage;
    const objects = flowObjects;

    await objects.btnSettings.waitFor({ state: 'visible', timeout: 10000 });
    const previousAvatarSrc = await objects.btnSettings.getAttribute('src');

    await objects.btnSettings.click();
    await objects.btnUpdatePicture.waitFor({ state: 'visible', timeout: 10000 });
    await objects.btnUpdatePicture.click();

    await objects.fileInput.setInputFiles(PROJECT_AVATAR_PATH);
    await page.waitForTimeout(3000);

    // Verify avatar source changed after upload.
    await expect.poll(async () => objects.btnSettings.getAttribute('src')).not.toBe(previousAvatarSrc);
  });

    test('Dashboard_16: Send feedback', async () => {
    const page = flowPage;
    const objects = flowObjects;
    const context = flowContext;

    await objects.btnSendFeedback.first().waitFor({ state: 'visible' });

    const [feedbackPage] = await Promise.all([
      context.waitForEvent('page'),
      objects.btnSendFeedback.first().click(),
    ]);

    await windowCountShouldBe(page, 2);

    await feedbackPage.waitForLoadState('domcontentloaded');
    await expect(feedbackPage).toHaveURL(new RegExp(FORM_FEEDBACK));
    await feedbackPage.close();

    await expect(page.locator('.bg-surface-neutral-primary').first()).toBeVisible();
  });

  test('Dashboard_21: Verify Manager role (Super User)', async ({ browser }) => {
    const ownerPage = flowPage;
    const ownerObjects = flowObjects;
    const isoDate = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

    // Step 1: Update names for 2 projects by opening Edit Project and reading current names from input.
    await ownerObjects.searchTextbox.clear();
    await ownerPage.waitForTimeout(1000);

    await openEditProject(ownerPage, ownerObjects);
    const firstProjectCurrentName = (await ownerObjects.txtProjectName.inputValue()).trim();
    const firstProjectBaseName = firstProjectCurrentName.replace(/\s\+\s(without manager|with manager)(\s\(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z\))?$/, '');
    const projectWithoutManager = `${firstProjectBaseName} + without manager (${isoDate})`;
    await ownerObjects.txtProjectName.fill(projectWithoutManager);
    await ownerObjects.btnSave.click();
    await ownerObjects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });

    const secondProjectEllipsisDropdown = ownerObjects.projectItem.nth(1).locator('.v-popper--theme-dropdown').first();
    await secondProjectEllipsisDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await secondProjectEllipsisDropdown.click();
    await ownerObjects.btnEditProject.first().waitFor({ state: 'visible', timeout: 10000 });
    await ownerObjects.btnEditProject.first().click();

    const secondProjectCurrentName = (await ownerObjects.txtProjectName.inputValue()).trim();
    const secondProjectBaseName = secondProjectCurrentName.replace(/\s\+\s(without manager|with manager)(\s\(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z\))?$/, '');
    const projectWithManager = `${secondProjectBaseName} + with manager (${isoDate})`;
    await ownerObjects.txtProjectName.fill(projectWithManager);
    await ownerObjects.btnSave.click();
    await ownerObjects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });

    // Step 2: Open project "with manager" and add manager as a member.
    await ownerObjects.searchTextbox.fill(projectWithManager);
    await ownerPage.waitForTimeout(1000);
    await openManageTeamMembers(ownerPage, ownerObjects);
    await ownerObjects.txtAddTeamMember.fill(MANAGER);
    await ownerPage.waitForTimeout(2000);
    await ownerPage.locator("//li[normalize-space(.)='Khoa Nguyen']").click();
    await ownerObjects.btnSave.click();
    await ownerObjects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });

    // Step 3: Login as manager in a separate context (same pattern as Dashboard_3).
    const managerContext = await browser.newContext({ viewport: null });
    const managerPage = await managerContext.newPage();
    const managerCommon = new CommonFunctions(managerPage);
    const { objects: managerObjects } = await setup(managerPage);

    await managerCommon.login(HOST, MANAGER, PASSSWORD);
    await managerPage.locator('.bg-surface-neutral-primary').first().waitFor({ state: 'visible', timeout: 30000 });

    // Step 4: Verify manager can see both projects.
    await managerObjects.searchTextbox.fill(projectWithoutManager);
    await managerPage.waitForTimeout(1000);
    await expect(managerPage.locator('body')).toContainText(projectWithoutManager);

    await managerObjects.searchTextbox.fill(projectWithManager);
    await managerPage.waitForTimeout(1000);
    await expect(managerPage.locator('body')).toContainText(projectWithManager);

    // Step 5: Manager opens "with manager" project, removes self from member list, và vẫn thấy project.
    await managerObjects.searchTextbox.fill(projectWithManager);
    await managerPage.waitForTimeout(1000);
    await openManageTeamMembers(managerPage, managerObjects);
    await managerObjects.btnRemoveMember.waitFor({ state: 'visible', timeout: 10000 });
    await managerObjects.btnRemoveMember.click();
    // Wait until manager is removed from the member list (Remove button disappears)
    await expect(managerObjects.btnRemoveMember).toBeHidden({ timeout: 10000 });
    await managerObjects.btnSave.click();
    // Wait until changes are saved (Save button disappears)
    await managerObjects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });

    // Verify project is still visible to manager after removing self from members.
    await managerObjects.searchTextbox.fill(projectWithManager);
    await managerPage.waitForTimeout(1000);
    await expect(managerPage.locator('body')).toContainText(projectWithManager);

    await managerContext.close();
  });

});
